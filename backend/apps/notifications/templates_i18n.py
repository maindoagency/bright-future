"""Transactional notification copy in en / pt / es / fr.

SES/push delivery selects templates by User.preferred_language.
"""

from __future__ import annotations

TEMPLATES: dict[str, dict[str, dict[str, str]]] = {
    "welcome": {
        "en": {
            "title": "Welcome to BrightFuture",
            "body": "Your account is ready. Discover mentors and scholarships in one place.",
        },
        "pt": {
            "title": "Bem-vindo ao BrightFuture",
            "body": "A sua conta está pronta. Descubra mentores e bolsas num só lugar.",
        },
        "es": {
            "title": "Bienvenido a BrightFuture",
            "body": "Tu cuenta está lista. Descubre mentores y becas en un solo lugar.",
        },
        "fr": {
            "title": "Bienvenue sur BrightFuture",
            "body": "Votre compte est prêt. Découvrez mentors et bourses en un seul endroit.",
        },
    },
    "application_submitted": {
        "en": {
            "title": "Application submitted",
            "body": "We received your scholarship application.",
        },
        "pt": {
            "title": "Candidatura enviada",
            "body": "Recebemos a sua candidatura à bolsa.",
        },
        "es": {
            "title": "Solicitud enviada",
            "body": "Recibimos tu solicitud de beca.",
        },
        "fr": {
            "title": "Candidature envoyée",
            "body": "Nous avons reçu votre candidature à la bourse.",
        },
    },
    "mentorship_request": {
        "en": {
            "title": "New mentorship request",
            "body": "A learner requested mentorship with you.",
        },
        "pt": {
            "title": "Novo pedido de mentoria",
            "body": "Um aluno pediu mentoria consigo.",
        },
        "es": {
            "title": "Nueva solicitud de mentoría",
            "body": "Un estudiante solicitó mentoría contigo.",
        },
        "fr": {
            "title": "Nouvelle demande de mentorat",
            "body": "Un apprenant a demandé un mentorat avec vous.",
        },
    },
}


def render_notification(key: str, language: str) -> dict[str, str]:
    lang = (language or "en").split("-")[0]
    bundle = TEMPLATES.get(key, {})
    return bundle.get(lang) or bundle.get("en") or {"title": key, "body": ""}
