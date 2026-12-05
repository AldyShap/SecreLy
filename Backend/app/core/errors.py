from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


def install_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(HTTPException)
    async def http_error_handler(request: Request, exc: HTTPException) -> JSONResponse:
        del request
        known_codes = {
            "EMAIL_EXISTS",
            "INVALID_CREDENTIALS",
            "SESSION_INVALID",
            "CSRF_INVALID",
            "UNAUTHENTICATED",
            "FORBIDDEN",
            "GROUP_LOCKED",
            "GROUP_SIZE_LIMIT",
            "DRAW_ALREADY_EXISTS",
            "GROUP_NOT_READY",
            "DRAW_SEARCH_LIMIT",
            "DRAW_NOT_POSSIBLE",
            "SELF_EXCLUSION",
            "INVALID_EXCLUSION",
            "EMPTY_MESSAGE",
        }
        code = (
            "NOT_FOUND"
            if exc.status_code == 404
            else exc.detail
            if isinstance(exc.detail, str) and exc.detail in known_codes
            else "REQUEST_FAILED"
        )
        message = {
            "NOT_FOUND": "Resource not found.",
            "EMAIL_EXISTS": "An account with this email already exists.",
            "INVALID_CREDENTIALS": "Email or password is incorrect.",
            "SESSION_INVALID": "The refresh session is invalid or expired.",
            "CSRF_INVALID": "The request could not be verified.",
            "UNAUTHENTICATED": "Authentication is required.",
        }.get(code, "The request failed.")
        return JSONResponse(
            status_code=exc.status_code,
            content={"error": {"code": code, "message": message, "details": {}}},
            headers=exc.headers,
        )

    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        del request, exc
        return JSONResponse(
            status_code=422,
            content={
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": "The request is invalid.",
                    "details": {},
                }
            },
        )

    @app.exception_handler(Exception)
    async def unexpected_error_handler(request: Request, exc: Exception) -> JSONResponse:
        del request, exc
        return JSONResponse(
            status_code=500,
            content={
                "error": {
                    "code": "INTERNAL_ERROR",
                    "message": "An unexpected error occurred.",
                    "details": {},
                }
            },
        )
