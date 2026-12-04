from langgraph.graph import StateGraph, START, END

from app.agents.agent_state import SecurityAgentState
from app.agents.analyst_agent import analyst_agent
from app.agents.research_agent import research_agent
from app.agents.fix_verification_agent import fix_verification_agent


def generate_final_report(state: SecurityAgentState) -> dict:
    report = f"""
# SentinelAI Security Analysis Report

## Finding Details

Finding ID: {state.get("finding_id", "N/A")}
Title: {state.get("title", "Unknown")}
Severity: {state.get("severity", "Unknown")}
File: {state.get("file_path", "Unknown")}
Line: {state.get("line_number", "Unknown")}

## 1. Security Analysis

{state.get("analysis", "Not available")}

## 2. Security Knowledge Research

{state.get("research_context", "No relevant knowledge found.")}

## 3. Fix Verification Review

{state.get("verification", "Not available")}

## Important Notice

This report contains AI-generated analysis and recommendations.
It does not confirm that the vulnerability has been fixed.
Human review and security testing are required.
"""

    return {"final_report": report}


def build_security_workflow():
    workflow = StateGraph(SecurityAgentState)

    workflow.add_node("analyst", analyst_agent)
    workflow.add_node("researcher", research_agent)
    workflow.add_node("verifier", fix_verification_agent)
    workflow.add_node("report", generate_final_report)

    workflow.add_edge(START, "analyst")
    workflow.add_edge("analyst", "researcher")
    workflow.add_edge("researcher", "verifier")
    workflow.add_edge("verifier", "report")
    workflow.add_edge("report", END)

    return workflow.compile()


security_workflow = build_security_workflow()


def run_security_workflow(finding_data: dict) -> dict:
    return security_workflow.invoke(finding_data)
