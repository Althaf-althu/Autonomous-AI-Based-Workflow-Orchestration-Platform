from typing import Callable, Dict, Any, List, Optional
from pydantic import BaseModel

class ToolDefinition(BaseModel):
    name: str
    description: str
    category: str = "general"
    requires_approval: bool = False
    input_schema: Dict[str, Any] = {}

class ToolRegistry:
    def __init__(self):
        self._tools: Dict[str, ToolDefinition] = {}
        self._executors: Dict[str, Callable] = {}

    def register(
        self,
        name: str,
        description: str,
        category: str = "general",
        requires_approval: bool = False,
        input_schema: Optional[Dict[str, Any]] = None
    ):
        """Decorator to register a tool and its execution function."""
        def decorator(fn: Callable):
            self._tools[name] = ToolDefinition(
                name=name,
                description=description,
                category=category,
                requires_approval=requires_approval,
                input_schema=input_schema or {}
            )
            self._executors[name] = fn
            return fn
        return decorator

    def get_tool(self, name: str) -> Optional[ToolDefinition]:
        return self._tools.get(name)

    def get_executor(self, name: str) -> Optional[Callable]:
        return self._executors.get(name)

    def list_tools(self) -> List[ToolDefinition]:
        return list(self._tools.values())

    def get_catalog_prompt(self) -> str:
        """Returns a concise description of available tools for the AI planner."""
        lines = []
        for tool in self._tools.values():
            approval_badge = "[REQUIRES HUMAN APPROVAL]" if tool.requires_approval else "[AUTOMATIC]"
            lines.append(f"- **{tool.name}** {approval_badge}: {tool.description}")
            if tool.input_schema:
                lines.append(f"  Input parameters: {tool.input_schema.get('properties', {})}")
        return "\n".join(lines)

registry = ToolRegistry()
