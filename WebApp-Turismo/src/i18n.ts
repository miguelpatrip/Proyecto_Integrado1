import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";

// Español por defecto; inglés si el turista lo elige (cookie NEXT_LOCALE). Para agregar un idioma: crear messages/<id>.json
export default getRequestConfig(async () => {
  const locale = cookies().get("NEXT_LOCALE")?.value === "en" ? "en" : "es";
  return { locale, messages: (await import(`../messages/${locale}.json`)).default };
});
