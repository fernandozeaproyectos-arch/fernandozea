type AuthRegistrationError = { code?: string; status?: number };

export function registrationErrorMessage({ code, status }: AuthRegistrationError): string {
  switch (code) {
    case "signup_disabled":
      return "La Academia de Oratoria todavía no ha habilitado el registro de cuentas. Contacta con la Academia de Oratoria para que active las solicitudes.";
    case "email_provider_disabled":
      return "El registro con correo está desactivado. Contacta con la Academia de Oratoria para que habilite esta opción.";
    case "email_address_not_authorized":
      return "El servicio de confirmación de la Academia de Oratoria todavía restringe los correos que pueden recibir mensajes. Contacta con la Academia de Oratoria.";
    case "over_email_send_rate_limit":
      return "El servicio de confirmación alcanzó su límite de correos. Espera unos minutos antes de volver a intentar.";
    case "over_request_rate_limit":
      return "Se alcanzó el límite de solicitudes. Espera unos minutos antes de volver a intentar.";
    case "weak_password":
      return "Elige una contraseña más segura. Combina mayúsculas, minúsculas, números y símbolos.";
    case "email_address_invalid":
    case "validation_failed":
      return "El servicio de registro no aceptó los datos. Revisa el correo electrónico y los requisitos de contraseña.";
    case "user_already_exists":
    case "email_exists":
      return "Si ya solicitaste acceso con este correo, revisa tu bandeja de entrada o inicia sesión. También puedes recuperar tu contraseña.";
    case "unexpected_failure":
    case "hook_timeout":
    case "hook_timeout_after_retry":
      return "El servicio de la Academia de Oratoria falló al procesar el registro. Si vuelve a ocurrir, contacta con la Academia de Oratoria e indica el código REG-SERVICIO.";
    case "captcha_failed":
      return "No se pudo verificar la solicitud. Recarga la página y vuelve a intentar. Si continúa, contacta con la Academia de Oratoria.";
  }

  if (status === 429)
    return "Se alcanzó el límite de solicitudes. Espera unos minutos antes de volver a intentar.";
  if (status === 401 || status === 403)
    return "El servicio de registro rechazó la conexión del sitio. Contacta con la Academia de Oratoria e indica el código REG-CONEXIÓN.";
  if (status === 0 || status === undefined)
    return "No se pudo conectar con el servicio de registro. Comprueba tu conexión y vuelve a intentar.";
  const reference =
    Number.isInteger(status) && status >= 400 && status <= 599 ? `REG-${status}` : "REG-SERVICIO";
  return `El servicio de registro no pudo procesar la solicitud. Si continúa, contacta con la Academia de Oratoria e indica el código ${reference}.`;
}
