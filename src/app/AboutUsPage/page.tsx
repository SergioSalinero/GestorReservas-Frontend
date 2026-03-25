// app/PrivacyPolicy/page.tsx
"use client";

import { Box, Typography, Divider } from "@mui/material";

export default function PrivacyPolicyPage() {
  return (
    <Box
      sx={{
        padding: {
          xs: "20px 15px", // móviles
          sm: "30px 40px", // tablets y más grandes
        },
        maxWidth: "900px",
        margin: "0 auto",
        boxSizing: "border-box",
      }}
    >
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Políticas de Privacidad
      </Typography>

      <Typography variant="body1" sx={{ textAlign: "justify" }}>
        En ReservIA valoramos y respetamos la privacidad de
        nuestros clientes y usuarios. Este documento describe cómo recopilamos,
        utilizamos y protegemos su información personal, en cumplimiento con la
        normativa vigente.
      </Typography>

      <Divider sx={{ my: 3 }} />

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        1. Quiénes somos y cómo contactarnos
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
        ReservIA es un proyecto en fase piloto que ofrece un asistente para gestión de citas y reservas mediante WhatsApp y, opcionalmente, llamadas de voz. Hasta su constitución formal como sociedad, el servicio es operado por su equipo promotor.<br/><br/>
        Contacto principal (privacidad): [villadk@gmail.com](mailto:villadk@gmail.com)<br/>
        Teléfono de contacto: +34 666 052 411

        Si tienes cualquier duda sobre esta Política o deseas ejercer tus derechos de protección de datos, escríbenos al correo indicado.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        2. Alcance de esta Política
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
        Esta Política se aplica a:<br/><br/>

       Comercios que usan ReservIA (p. ej., peluquerías, restaurantes) y a su personal autorizado.
       Clientes finales de esos comercios que interactúan con el comercio a través de WhatsApp o llamadas gestionadas por ReservIA.<br/><br/>
       No está dirigida a menores de 16 años. Si eres padre/madre/tutor y crees que un menor nos proporcionó datos, contáctanos para eliminarlos.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        3. Qué datos tratamos
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
        Tratamos únicamente los datos necesarios para prestar el servicio. En función de la configuración de cada comercio y de los canales activados, podemos tratar:
      </Typography>

      <Typography fontWeight="bold" gutterBottom>
        3.1. Datos de clientes del comercio
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
        Identificación y contacto: nombre (si consta en el perfil o lo facilita el usuario), número de teléfono, alias en WhatsApp.
        Contenido de comunicaciones: mensajes de texto, imágenes y otros adjuntos enviados por WhatsApp; registros de interacción necesarios para gestionar reservas (p. ej., fecha/servicio).
        Metadatos técnicos: fecha/hora de mensajes y llamadas, identificadores de conversación, estado de entrega/lectura.
        Voz (si se activa el canal telefónico): audio de la llamada y transcripción generada para cursar la reserva y/o dejar constancia operativa.
      </Typography>

      <Typography fontWeight="bold" gutterBottom>
        3.2. Datos del comercio 
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
         Datos de cuenta y negocio: nombre comercial, teléfonos de atención, horarios, catálogo de servicios, reglas de reserva/cancelación, usuarios autorizados y sus emails/teléfonos.
         Uso del servicio: eventos de sistema para soporte (p. ej., errores, logs mínimos de operación), preferencias de configuración.<br/><br/>
          No solicitamos ni deseamos datos de categorías especiales (salud, opiniones políticas, religión, etc.). Pedimos a comercios y usuarios que no envíen esa información por estos canales. Si accidentalmente la recibimos, la eliminaremos en cuanto sea razonablemente posible.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        4. Finalidades del tratamiento
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
        Usamos los datos exclusivamente para:<br/><br/>

        Prestar el servicio de mensajería y voz entre comercio y sus clientes, mediante WhatsApp y/o teléfono.<br/>
        Gestionar reservas/citas (crear, consultar, modificar, cancelar) conforme a las reglas definidas por el comercio.<br/>
        Envío de confirmaciones y recordatorios (si el comercio lo configura) por WhatsApp o llamada.<br/>
        Atención y soporte, detectar incidencias, mejorar estabilidad y seguridad del servicio.<br/>
        Estadística agregada y anonimizada para mejorar el rendimiento (nunca con información que identifique a una persona).<br/><br/>

        No utilizamos los datos para publicidad propia ni vendemos datos a terceros.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        5. Bases jurídicas
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
        Según el caso, tratamos los datos sobre las siguientes bases:<br/><br/>

        Ejecución de un contrato / relación precontractual con el comercio (provisión del servicio).<br/>
        Interés legítimo del comercio en atender comunicaciones de sus clientes por los canales donde éstos le contactan.<br/>
        Consentimiento del usuario final cuando resulte exigible (p. ej., comunicaciones proactivas o recordatorios si así lo requiere la normativa aplicable).<br/><br/>

        En términos de roles, para los datos de los clientes finales el comercio suele actuar como Responsable y ReservIA como Encargado del tratamiento. Para datos de cuenta del comercio, ReservIA actúa como Responsable.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        6. Con quién compartimos datos
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
        No cedemos datos a terceros con fines comerciales. Para operar el servicio recurrimos a proveedores que actúan como encargados/subencargados, por ejemplo:<br/><br/>

        Meta Platforms / WhatsApp: transporte y entrega de mensajes.<br/>
        Proveedor de telefonía VoIP (p. ej., número fijo y enrutado de llamadas) cuando el canal de voz está activo.<br/>
        Plataforma de agentes de voz para reconocimiento/generación de voz y orquestación de llamadas.<br/>
        Alojamiento/infraestructura (servidores y almacenamiento) para la aplicación y la base de datos.<br/>
        Proveedores de IA/LLM (p. ej., modelos de lenguaje para asistir en comprensión de consultas, si se configura) únicamente como parte del flujo técnico para dar respuesta y sin usos secundarios.<br/><br/>

        Estos proveedores procesan los datos solo siguiendo nuestras instrucciones y adoptando medidas de seguridad adecuadas. La lista de proveedores puede variar con la evolución del servicio; mantendremos esta sección actualizada o, en su caso, informaremos al comercio.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        7. Transferencias internacionales
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
        Algunos proveedores pueden estar ubicados fuera del Espacio Económico Europeo. En esos casos, procuramos que existan garantías adecuadas (p. ej., Cláusulas Contractuales Tipo de la Comisión Europea) y medidas de seguridad técnicas para proteger la información.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        8. Plazos de conservación
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
         Conversaciones y reservas: por defecto, hasta 6 meses desde su generación, salvo que el comercio configure un plazo distinto o solicite supresión antes.<br/>
         Registros técnicos (logs mínimos): hasta 3 meses para diagnóstico y seguridad.<br/>
         Datos de cuenta del comercio: mientras dure la relación contractual y, tras su fin, durante los plazos legales aplicables (p. ej., 6 años para información de facturación si corresponde).<br/><br/>

         Cuando ya no sean necesarios, los datos se eliminarán o anonimizarán de forma segura.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        9. Seguridad
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
         Aplicamos medidas técnicas y organizativas razonables para proteger los datos frente a accesos no autorizados, pérdida o divulgación (p. ej., cifrado en tránsito mediante TLS, control de accesos, copias de seguridad, registro y revisión de incidencias). Ningún sistema es 100% infalible, pero trabajamos continuamente para mejorar nuestras defensas.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        10. Derechos de las personas
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
         Los titulares de los datos pueden ejercer sus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad.<br/>
         Para ejercerlos o retirar el consentimiento, escríbenos a [villadk@gmail.com](mailto:villadk@gmail.com) desde el email o número asociados y describe tu solicitud. Respondemos en un plazo máximo de 30 días (salvo complejidad). Si la solicitud afecta a datos que gestiona un comercio (p. ej., conversaciones con un negocio concreto), podremos canalizarla con dicho comercio para su adecuada atención.<br/><br/>

         También puedes presentar una reclamación ante la autoridad de control competente (en España, AEPD), sin perjuicio de que te animamos a contactarnos primero para resolver cualquier cuestión.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        11. Menores
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
         El servicio no está dirigido a menores de 16 años. No recopilamos deliberadamente información de menores. Si detectamos datos de un menor sin autorización, procederemos a su eliminación.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        12. Sitio web y cookies
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
         A fecha de esta versión no mantenemos un sitio web público activo para el servicio. Si en el futuro publicamos un sitio y utilizamos cookies u otras tecnologías de seguimiento, lo indicaremos en una Política de Cookies separada y/o en una versión actualizada de esta Política.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        13. Cambios en esta Política
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
         Podemos actualizar esta Política para reflejar cambios legales, técnicos u operativos. Publicaremos la versión vigente en esta misma URL indicando la fecha de actualización. Si los cambios fueran sustanciales, notificaremos a los comercios por los canales habituales.
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        14. Resumen de compromisos clave
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
          Solo tratamos los datos imprescindibles para gestionar comunicaciones y reservas.<br/>
          No vendemos datos ni los usamos con fines de publicidad.<br/>
          Trabajamos con proveedores que garantizan seguridad y confidencialidad.<br/>
          Ofrecemos mecanismos claros para ejercer derechos y eliminar información.<br/>
      </Typography>

      <Typography variant="h6" fontWeight="bold" gutterBottom>
        Información adicional opcional
      </Typography>
      <Typography variant="body1" sx={{ textAlign: "justify" }}>
          Si eres un comercio que usa ReservIA y deseas un Acuerdo de Encargado del Tratamiento (DPA), solicítalo al contacto de privacidad. Proporcionamos un modelo estándar sin coste durante la fase piloto.
      </Typography>

      <Divider sx={{ my: 3 }} />

      <Typography variant="body2" color="text.secondary">
        Fecha de entrada en vigor: 12/09/2025<br/>
        Última actualización: 12/09/2025
      </Typography>
    </Box>
  );
}
