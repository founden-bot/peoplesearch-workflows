"""
AWS Strands Agents + PeopleSearch.im Remote MCP starter.
Works with both direct API keys and consolidated AWS Marketplace subscriptions
(https://peoplesearch.im/developers/aws-marketplace).
"""
import os
from strands import Agent
from strands.tools.mcp import MCPClient


def build_prospecting_agent() -> Agent:
    peoplesearch_mcp = MCPClient(
        url="https://peoplesearch.im/api/mcp",
        headers={"Authorization": f"Bearer {os.environ['PEOPLESEARCH_API_KEY']}"},
    )
    return Agent(tools=[peoplesearch_mcp])


if __name__ == "__main__":
    agent = build_prospecting_agent()
    print(agent(
        "Use find_people_at_companies to find 2 Heads of Engineering or VPs of Product "
        "at stripe.com, linear.app, and vercel.com with verified work emails. "
        "Return a concise markdown table with name, title, company, verified email, and LinkedIn URL."
    ))
