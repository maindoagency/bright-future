from apps.platform_admin.models import PlatformSetting


DEFAULT_FLAGS = {
    "joblift_coming_soon": True,
    "joblift_enabled": False,
}


def get_joblift_flags() -> dict[str, bool]:
    flags = dict(DEFAULT_FLAGS)
    for key in DEFAULT_FLAGS:
        row = PlatformSetting.objects.filter(key=key).first()
        if row and isinstance(row.value, dict) and "enabled" in row.value:
            flags[key] = bool(row.value["enabled"])
        elif row and isinstance(row.value, bool):
            flags[key] = row.value
    return flags


def ensure_joblift_settings() -> None:
    for key, enabled in DEFAULT_FLAGS.items():
        PlatformSetting.objects.get_or_create(
            key=key,
            defaults={
                "value": {"enabled": enabled},
                "description": f"JobLift feature flag: {key}",
            },
        )
