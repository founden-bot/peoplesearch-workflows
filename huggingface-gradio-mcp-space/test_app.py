"""Unit tests for the PeopleSearch.im Hugging Face Space formatting and live public endpoint checks."""

import unittest
from unittest.mock import patch

import app as space_app


class TestHuggingFaceSpace(unittest.TestCase):
    def test_build_unlock_url_encodes_query(self):
        url = space_app.build_unlock_url("VP of Engineering at Stripe")
        self.assertEqual(
            url,
            "https://peoplesearch.im/login?q=VP%20of%20Engineering%20at%20Stripe",
        )

    def test_build_unlock_url_empty_defaults_to_signup(self):
        self.assertEqual(
            space_app.build_unlock_url("   "),
            "https://peoplesearch.im/login?mode=signup&next=/app",
        )

    def test_format_search_markdown_renders_table_and_unlock_link(self):
        sample = {
            "ok": True,
            "total": 42,
            "summary": "Engineering leaders at Stripe",
            "results": [
                {
                    "maskedName": "D*** S***",
                    "title": "VP of Engineering",
                    "location": "San Francisco, CA",
                    "industry": "Financial Services",
                    "emailChance": "good",
                }
            ],
        }
        md = space_app.format_search_markdown("VP of Engineering at Stripe", 200, sample)
        self.assertIn("42 matching people found", md)
        self.assertIn("D*** S***", md)
        self.assertIn("https://peoplesearch.im/login?q=VP%20of%20Engineering%20at%20Stripe", md)
        self.assertNotIn("\u2014", md)

    def test_format_search_markdown_handles_402_and_429(self):
        md_402 = space_app.format_search_markdown("CTO at Acme", 402, {"message": "Out of credits"})
        self.assertIn("HTTP 402", md_402)
        self.assertIn("https://peoplesearch.im/pricing", md_402)

        md_429 = space_app.format_search_markdown("CTO at Acme", 429, {"message": "Limit reached"})
        self.assertIn("HTTP 429", md_429)
        self.assertIn("https://peoplesearch.im/login?q=CTO%20at%20Acme", md_429)

    def test_deliver_without_key_guides_to_signup(self):
        out = space_app.deliver_verified_contacts("Head of Sales at Linear", api_key="")
        self.assertIn("API Key Required", out)
        self.assertIn("https://peoplesearch.im/login?mode=signup&next=/developers#api-keys", out)

    @patch.object(space_app, "api_request")
    def test_get_credit_packs_formats_table(self, mock_req):
        mock_req.return_value = (
            200,
            {
                "ok": True,
                "validMonths": 12,
                "packs": [
                    {"name": "Trial", "priceUsd": 5, "credits": 100, "perCredit": "$0.05"},
                    {"name": "Starter", "priceUsd": 19, "credits": 500, "perCredit": "$0.038"},
                ],
                "highVolumePack": {"name": "Agency", "priceUsd": 150, "credits": 5600, "perCredit": "$0.027"},
            },
        )
        out = space_app.get_credit_packs()
        self.assertIn("| Trial | $5 | 100 | $0.05 | 12 months |", out)
        self.assertIn("| Agency | $150 | 5600 | $0.027 | 12 months |", out)


if __name__ == "__main__":
    unittest.main()
