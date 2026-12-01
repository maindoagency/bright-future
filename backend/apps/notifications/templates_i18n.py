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
    "account_approved": {
        "en": {
            "title": "Your BrightFuture account was approved",
            "body": "A platform administrator approved your account. You can now sign in and use BrightFuture.",
        },
        "pt": {
            "title": "A sua conta BrightFuture foi aprovada",
            "body": "Um administrador da plataforma aprovou a sua conta. Já pode entrar e usar o BrightFuture.",
        },
        "es": {
            "title": "Tu cuenta de BrightFuture fue aprobada",
            "body": "Un administrador de la plataforma aprobó tu cuenta. Ya puedes iniciar sesión y usar BrightFuture.",
        },
        "fr": {
            "title": "Votre compte BrightFuture a été approuvé",
            "body": "Un administrateur de la plateforme a approuvé votre compte. Vous pouvez maintenant vous connecter et utiliser BrightFuture.",
        },
    },
    "account_rejected": {
        "en": {
            "title": "BrightFuture registration update",
            "body": "Your BrightFuture registration was not approved. Contact support if you believe this is a mistake.",
        },
        "pt": {
            "title": "Atualização do registo BrightFuture",
            "body": "O seu registo no BrightFuture não foi aprovado. Contacte o suporte se achar que foi um engano.",
        },
        "es": {
            "title": "Actualización del registro BrightFuture",
            "body": "Tu registro en BrightFuture no fue aprobado. Contacta soporte si crees que es un error.",
        },
        "fr": {
            "title": "Mise à jour de l’inscription BrightFuture",
            "body": "Votre inscription BrightFuture n’a pas été approuvée. Contactez le support si vous pensez qu’il s’agit d’une erreur.",
        },
    },
    "account_pending": {
        "en": {
            "title": "Account pending approval",
            "body": "Thanks for joining BrightFuture. A platform administrator will review your account shortly.",
        },
        "pt": {
            "title": "Conta pendente de aprovação",
            "body": "Obrigado por se juntar ao BrightFuture. Um administrador irá rever a sua conta em breve.",
        },
        "es": {
            "title": "Cuenta pendiente de aprobación",
            "body": "Gracias por unirte a BrightFuture. Un administrador revisará tu cuenta pronto.",
        },
        "fr": {
            "title": "Compte en attente d’approbation",
            "body": "Merci de rejoindre BrightFuture. Un administrateur examinera votre compte sous peu.",
        },
    },
}


def render_notification(key: str, language: str) -> dict[str, str]:
    lang = (language or "en").split("-")[0]
    bundle = TEMPLATES.get(key, {})
    return bundle.get(lang) or bundle.get("en") or {"title": key, "body": ""}
