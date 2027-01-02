// PeopleSearch.im for Microsoft Excel (Power Query M Script)
// Zero-approval setup:
// 1. Create an Excel Table named "Accounts" with columns: Company, Role
// 2. Data -> Get Data -> From Other Sources -> Blank Query -> Advanced Editor
// 3. Paste this script, replace YOUR_PEOPLESEARCH_API_KEY below (get 5 free verified work emails at
//    https://peoplesearch.im/login?mode=signup&next=/developers#api-keys), and click Done -> Close & Load.
// Pay-as-you-go credit packs from $5, valid 12 months, 0 credits charged on misses: https://peoplesearch.im/pricing

let
    ApiKey = "YOUR_PEOPLESEARCH_API_KEY",
    BaseUrl = "https://peoplesearch.im/api/v1/companies/people",
    Source = Excel.CurrentWorkbook(){[Name="Accounts"]}[Content],
    Typed = Table.TransformColumnTypes(Source, {{"Company", type text}, {"Role", type text}}),
    Clean = Table.SelectRows(Typed, each [Company] <> null and Text.Trim([Company]) <> "" and [Role] <> null and Text.Trim([Role]) <> ""),

    EnrichRow = (company as text, role as text) as record =>
        let
            Body = Json.FromValue([
                companies = {Text.Trim(company)},
                who = Text.Trim(role),
                perCompany = 1,
                withEmail = true
            ]),
            Raw = Web.Contents(
                BaseUrl,
                [
                    Headers = [
                        #"Authorization" = "Bearer " & ApiKey,
                        #"Content-Type" = "application/json",
                        #"Accept" = "application/json"
                    ],
                    Content = Body,
                    ManualStatusHandling = {400, 401, 402, 429, 500}
                ]
            ),
            Meta = Value.Metadata(Raw),
            Status = Record.FieldOrDefault(Meta, "Response.Status", 200),
            Parsed = try Json.Document(Raw) otherwise [],
            Companies = Record.FieldOrDefault(Parsed, "companies", {}),
            FirstCompany = if List.Count(Companies) > 0 then Companies{0} else [],
            People = Record.FieldOrDefault(FirstCompany, "people", {}),
            FirstPerson = if List.Count(People) > 0 then People{0} else null,
            Result =
                if Status = 402 then
                    [Name = "", Title = "", VerifiedWorkEmail = "", LinkedInUrl = "", Status = "Top up credits at https://peoplesearch.im/pricing"]
                else if Status >= 400 then
                    [Name = "", Title = "", VerifiedWorkEmail = "", LinkedInUrl = "", Status = "HTTP " & Text.From(Status)]
                else if FirstPerson = null then
                    [Name = "", Title = "", VerifiedWorkEmail = "", LinkedInUrl = "", Status = "No match (0 credits charged)"]
                else
                    [
                        Name = Record.FieldOrDefault(FirstPerson, "name", Record.FieldOrDefault(FirstPerson, "fullName", "")),
                        Title = Record.FieldOrDefault(FirstPerson, "title", Record.FieldOrDefault(FirstPerson, "headline", "")),
                        VerifiedWorkEmail = Record.FieldOrDefault(FirstPerson, "email", Record.FieldOrDefault(FirstPerson, "workEmail", "")),
                        LinkedInUrl = Record.FieldOrDefault(FirstPerson, "linkedinUrl", Record.FieldOrDefault(FirstPerson, "linkedin_url", "")),
                        Status = if Record.FieldOrDefault(FirstPerson, "email", "") <> "" then "Verified" else "Profile only (0 email credits)"
                    ]
        in
            Result,

    WithMatch = Table.AddColumn(Clean, "Match", each EnrichRow([Company], [Role])),
    Expanded = Table.ExpandRecordColumn(WithMatch, "Match", {"Name", "Title", "VerifiedWorkEmail", "LinkedInUrl", "Status"})
in
    Expanded
