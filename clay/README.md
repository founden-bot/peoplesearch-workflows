# PeopleSearch.im in Clay

Add a column with Clay's **HTTP API** enrichment: method `POST`, endpoint below, header `Authorization: Bearer sk_sift_...` (your key from https://peoplesearch.im/developers), and the raw JSON body. Insert a column where the body shows `{{Column Name}}` (type `/` in Clay). Then map the answer fields to columns.

## Work email from name and company domain

- Row needs: First Name, Last Name, Company Domain
- Endpoint: `POST https://peoplesearch.im/api/v1/tools`
- Cost: 2 credits per email found, refunded when nothing is found

```json
{"tool":"work-email-finder","input":{"firstname":"{{First Name}}","lastname":"{{Last Name}}","domainOrCompany":"{{Company Domain}}"}}
```

Map: `result.found`, `result.profile.email`, `result.profile.emailCertainty`, `result.profile.linkedinUrl`

## LinkedIn profile from a name

- Row needs: First Name, Last Name, and Company Domain or Job Title
- Endpoint: `POST https://peoplesearch.im/api/v1/tools`
- Cost: 2 credits per profile found, refunded when nothing is found

```json
{"tool":"linkedin-profile-finder","input":{"firstname":"{{First Name}}","lastname":"{{Last Name}}","companyOrDomain":"{{Company Domain}}","jobTitle":"{{Job Title}}"}}
```

Map: `result.found`, `result.profile.linkedinUrl`, `result.profile.title`, `result.profile.company`, `result.profile.location`

## Work email from a LinkedIn URL

- Row needs: LinkedIn URL
- Endpoint: `POST https://peoplesearch.im/api/v1/tools`
- Cost: 3 credits per email found, refunded when nothing is found

```json
{"tool":"linkedin-email-finder","input":{"url":"{{LinkedIn URL}}"}}
```

Map: `result.found`, `result.profile.email`, `result.profile.emailCertainty`, `result.profile.title`, `result.profile.company`

## The right contacts at an account

- Row needs: Company Domain (one row per account)
- Endpoint: `POST https://peoplesearch.im/api/v1/deliver`
- Cost: 1 credit per person and 1 per email found (refunded when none is)

```json
{"query":"VP or Head of Sales at {{Company Domain}}","count":3,"withEmail":true}
```

Map: `profiles (a list: write each item to a people table)`, `profiles[].profile.name`, `profiles[].profile.title`, `profiles[].profile.linkedinUrl`, `profiles[].profile.email`

Walkthrough with screenshots of the fields: https://peoplesearch.im/developers/clay
