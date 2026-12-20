import re
from typing import Annotated, Literal
from pydantic import AfterValidator, BaseModel, ConfigDict, EmailStr, Field, ValidationInfo, field_validator


def _require_clean_text(value: str | None) -> str | None:
    if value is None:
        return None
    if "\x00" in value:
        raise ValueError("Null byte is not allowed")
    cleaned = value.strip()
    if not cleaned:
        raise ValueError("Field cannot be blank")
    return cleaned

CleanStr = Annotated[str, AfterValidator(_require_clean_text)]

class SignupRequest(BaseModel):
    name: CleanStr = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=64)

    @field_validator("password")
    @classmethod
    def validate_password_bytes(cls, value: str) -> str:
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Password must be at most 72 bytes in UTF-8")
        return value


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class GoogleLoginRequest(BaseModel):
    id_token: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    role: str


class RoleUpdate(BaseModel):
    role: Literal["inventory_manager", "staff"]


class ItemIn(BaseModel):
    name: CleanStr = Field(min_length=1, max_length=100)
    category: CleanStr = Field(min_length=1, max_length=60)
    brand: str = Field(min_length=1, max_length=60)
    quantity: int = Field(ge=1, le=10000)

    @field_validator("name")
    @classmethod
    def validate_item_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not re.search(r"[a-zA-Z]", cleaned):
            raise ValueError("Product name must contain at least one letter")
        return cleaned

    @field_validator("category", "brand")
    @classmethod
    def validate_catalog_field(cls, value: str, info: ValidationInfo) -> str:
        cleaned = value.strip()
        field_label = (info.field_name or "Field").capitalize()
        if not cleaned:
            raise ValueError(f"{field_label} is required")
        if cleaned.lower() == "other":
            raise ValueError(
                f"Please enter a specific {(info.field_name or 'value')} instead of 'Other'"
            )
        if not re.search(r"[a-zA-Z0-9]", cleaned):
            raise ValueError(f"{field_label} must contain at least one letter or number")
        return cleaned


class ItemUpdate(ItemIn):
    quantity: int | None = Field(default=None, ge=0, le=10000)


class ItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    category: str
    brand: str
    quantity: int
    created_by: int


class ItemPage(BaseModel):
    page: int
    limit: int
    total: int
    items: list[ItemOut]
def _reject_nul_or_blank(v: str | None, allow_none: bool = True) -> str | None:
    if v is None:
        return None
    if "\x00" in v:
        raise ValueError("NUL byte is not allowed")
    cleaned = v.strip()
    if not allow_none and not cleaned:
        raise ValueError("Field cannot be blank")
    return cleaned
