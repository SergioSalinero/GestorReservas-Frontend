'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Typography,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Chip,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Search as SearchIcon,
} from '@mui/icons-material';

import Footer from "@/app/components/Footer";
import { GET_LOCAL_ID } from '@/app/utils/config';

interface FAQ {
  id: number;
  category: string;
  question: string;
  answer: string;
}

interface SupportTicket {
  title: string;
  description: string;
  category: string;
  priority: 'baja' | 'media' | 'alta' | 'critica';
  contactEmail: string;
}

const faqs: FAQ[] = [
  // ==================== RESERVAS ====================
  {
    id: 1,
    category: 'Reservas',
    question: '¿Cómo puedo hacer una nueva reserva?',
    answer: 'Para crear una nueva reserva, ve a la página de Reservas y haz clic en "Nueva Reserva". Completa todos los campos requeridos incluyendo cliente, servicio, empleado, fecha y hora. La hora de finalización se calcula automáticamente según la duración del servicio seleccionado.',
  },
  {
    id: 2,
    category: 'Reservas',
    question: '¿Puedo modificar una reserva existente?',
    answer: 'Sí, puedes modificar reservas existentes seleccionando una reserva en la tabla y haciendo clic en el botón "Editar". Se abrirá un formulario donde podrás modificar el cliente, servicio, empleado, fecha y hora.',
  },
  {
    id: 3,
    category: 'Reservas',
    question: '¿Cómo cancelo una reserva?',
    answer: 'Para cancelar reservas, selecciona una o varias reservas en la tabla usando los checkboxes y haz clic en el botón "Cancelar". Se te pedirá confirmación antes de realizar la cancelación.',
  },
  {
    id: 4,
    category: 'Reservas',
    question: '¿Qué filtros puedo usar en las reservas?',
    answer: 'Puedes filtrar reservas por: nombre del cliente, número de teléfono, nombre del servicio, nombre del empleado, estado (confirmada/cancelada), fecha, hora de inicio y hora de finalización. También puedes establecer un rango de fechas.',
  },
  {
    id: 5,
    category: 'Reservas',
    question: '¿El sistema detecta conflictos de horario?',
    answer: 'Sí, el sistema valida automáticamente que no haya solapamiento de reservas para el mismo empleado. Si detecta un conflicto, te mostrará un mensaje de error y no permitirá crear la reserva.',
  },
  {
    id: 6,
    category: 'Reservas',
    question: '¿Puedo crear un cliente nuevo desde la pantalla de reservas?',
    answer: 'Sí, al crear una nueva reserva puedes añadir un cliente nuevo directamente desde el formulario sin necesidad de ir a la página de Clientes.',
  },

  // ==================== CALENDARIO ====================
  {
    id: 7,
    category: 'Calendario',
    question: '¿Cómo uso el calendario para ver las reservas?',
    answer: 'En la página de Reservas, haz clic en el botón de calendario para abrir la vista de calendario. Puedes navegar entre meses usando las flechas y hacer clic en cualquier día para ver las reservas de esa fecha.',
  },
  {
    id: 8,
    category: 'Calendario',
    question: '¿El calendario muestra días festivos o cerrados?',
    answer: 'Sí, el calendario tiene en cuenta los horarios especiales configurados (festivos, vacaciones del local) y los muestra de forma diferenciada para que puedas identificar fácilmente los días no laborables.',
  },

  // ==================== CLIENTES ====================
  {
    id: 9,
    category: 'Clientes',
    question: '¿Cómo añado un nuevo cliente?',
    answer: 'Ve a la página de Clientes y haz clic en "Nuevo". Completa el nombre y número de teléfono del cliente. Opcionalmente puedes añadir advertencias o bloquear al cliente si es necesario.',
  },
  {
    id: 10,
    category: 'Clientes',
    question: '¿Qué es el sistema de advertencias de clientes?',
    answer: 'El sistema permite añadir advertencias a los clientes (por ejemplo, por impagos o mal comportamiento). Puedes ver el número de advertencias y bloquear clientes si es necesario, indicando el motivo del bloqueo.',
  },
  {
    id: 11,
    category: 'Clientes',
    question: '¿Puedo eliminar un cliente que tiene reservas futuras?',
    answer: 'No, el sistema no permite eliminar clientes que tienen reservas futuras programadas. Primero debes cancelar o completar sus reservas pendientes.',
  },
  {
    id: 12,
    category: 'Clientes',
    question: '¿Cómo busco un cliente específico?',
    answer: 'En la página de Clientes puedes buscar por nombre, teléfono, número de advertencias o estado (activo/bloqueado). También puedes filtrar por rango de fechas de creación.',
  },
  {
    id: 13,
    category: 'Clientes',
    question: '¿Cómo bloqueo o desbloqueo a un cliente?',
    answer: 'Selecciona el cliente en la tabla y haz clic en "Editar". En el formulario puedes activar o desactivar el estado de bloqueo e indicar el motivo. Los clientes bloqueados no podrán realizar nuevas reservas.',
  },

  // ==================== EMPLEADOS ====================
  {
    id: 14,
    category: 'Empleados',
    question: '¿Cómo añado un nuevo empleado?',
    answer: 'Ve a la página de Empleados y haz clic en "Nuevo". Introduce el nombre del empleado y guarda. El nuevo empleado estará activo por defecto y disponible para asignarle reservas.',
  },
  {
    id: 15,
    category: 'Empleados',
    question: '¿Puedo desactivar un empleado temporalmente?',
    answer: 'Sí, puedes editar un empleado y cambiar su estado a inactivo. Los empleados inactivos no aparecerán como opción al crear nuevas reservas, pero sus reservas existentes se mantendrán.',
  },
  {
    id: 16,
    category: 'Empleados',
    question: '¿Puedo eliminar un empleado con reservas futuras?',
    answer: 'No, el sistema protege la integridad de los datos y no permite eliminar empleados que tienen reservas futuras. Debes cancelar o reasignar sus reservas primero.',
  },
  {
    id: 17,
    category: 'Empleados',
    question: '¿Cómo veo las ausencias de un empleado?',
    answer: 'Desde la página de Empleados puedes acceder directamente a las ausencias de cada empleado. También puedes ir a la página de Ausencias de Empleados para ver y gestionar todas las ausencias.',
  },

  // ==================== AUSENCIAS DE EMPLEADOS ====================
  {
    id: 18,
    category: 'Empleados',
    question: '¿Cómo registro una ausencia o vacaciones de un empleado?',
    answer: 'Ve a la página de Ausencias de Empleados y haz clic en "Nueva". Selecciona el empleado, indica la fecha/hora de inicio y fin, y el motivo de la ausencia (vacaciones, enfermedad, etc.).',
  },
  {
    id: 19,
    category: 'Empleados',
    question: '¿El sistema evita conflictos entre ausencias y reservas?',
    answer: 'Sí, el sistema valida que no se superpongan ausencias del mismo empleado y tiene en cuenta las ausencias al mostrar disponibilidad para reservas.',
  },
  {
    id: 20,
    category: 'Empleados',
    question: '¿Puedo registrar ausencias parciales (solo unas horas)?',
    answer: 'Sí, al crear una ausencia puedes especificar tanto la fecha como la hora de inicio y fin, permitiendo registrar ausencias de solo unas horas dentro de un día laboral.',
  },

  // ==================== HORARIOS DE EMPLEADOS ====================
  {
    id: 21,
    category: 'Horarios',
    question: '¿Cómo configuro el horario de trabajo de un empleado?',
    answer: 'Ve a la página de Horarios de Empleados. Verás una cuadrícula con los empleados en filas y los días en columnas. Puedes arrastrar y soltar bloques horarios a las celdas o hacer clic para asignar horarios.',
  },
  {
    id: 22,
    category: 'Horarios',
    question: '¿Qué son los bloques horarios?',
    answer: 'Los bloques horarios son plantillas reutilizables que definen un horario de trabajo (ej: "Turno mañana 9:00-14:00"). Puedes crear bloques con diferentes colores para identificarlos fácilmente en la cuadrícula.',
  },
  {
    id: 23,
    category: 'Horarios',
    question: '¿Puedo copiar horarios de una semana a otra?',
    answer: 'Sí, usa la función "Copiar Horarios" para copiar los horarios de una semana o mes a otros períodos. Esto es muy útil para planificar horarios recurrentes.',
  },
  {
    id: 24,
    category: 'Horarios',
    question: '¿Puedo ver los horarios por semana o por mes?',
    answer: 'Sí, la vista de horarios de empleados tiene selector de vista semanal o mensual. Usa las flechas para navegar entre períodos o el botón "Hoy" para ir al período actual.',
  },

  // ==================== HORARIOS DEL LOCAL ====================
  {
    id: 25,
    category: 'Horarios',
    question: '¿Cómo configuro el horario de apertura del local?',
    answer: 'Ve a la página de Horarios del Local y en la pestaña "Horarios Laborales" configura los horarios de apertura y cierre para cada día de la semana, tanto en turno de mañana como de tarde.',
  },
  {
    id: 26,
    category: 'Horarios',
    question: '¿Cómo marco un día como cerrado?',
    answer: 'En la configuración de Horarios del Local, al editar un día puedes marcarlo como "Cerrado". Esto aplicará a todos los días de ese tipo (ej: todos los domingos).',
  },
  {
    id: 27,
    category: 'Horarios',
    question: '¿Qué son los horarios especiales?',
    answer: 'Los horarios especiales son excepciones a los horarios regulares para fechas específicas como festivos, vacaciones del negocio o eventos especiales. Se configuran en la pestaña "Horarios Especiales".',
  },
  {
    id: 28,
    category: 'Horarios',
    question: '¿Cómo añado un día festivo o de cierre especial?',
    answer: 'Ve a Horarios del Local > Horarios Especiales y haz clic en "Nuevo". Selecciona la fecha específica y configura el horario especial o márcalo como cerrado. Esta configuración solo afectará a esa fecha concreta.',
  },

  // ==================== SERVICIOS ====================
  {
    id: 29,
    category: 'Servicios',
    question: '¿Cómo añado un nuevo servicio?',
    answer: 'Ve a la página de Servicios y haz clic en "Nuevo". Introduce el nombre del servicio, su duración en minutos y el precio. El servicio estará disponible inmediatamente para nuevas reservas.',
  },
  {
    id: 30,
    category: 'Servicios',
    question: '¿Puedo desactivar un servicio sin eliminarlo?',
    answer: 'Sí, puedes editar un servicio y cambiar su estado a inactivo. Los servicios inactivos no aparecerán como opción al crear nuevas reservas, pero las reservas existentes se mantendrán.',
  },
  {
    id: 31,
    category: 'Servicios',
    question: '¿Puedo eliminar un servicio con reservas futuras?',
    answer: 'No, el sistema no permite eliminar servicios que tienen reservas futuras asociadas. Debes cancelar esas reservas o esperar a que se completen.',
  },
  {
    id: 32,
    category: 'Servicios',
    question: '¿La duración del servicio afecta a las reservas?',
    answer: 'Sí, la duración del servicio se usa para calcular automáticamente la hora de finalización de las reservas y para detectar conflictos de horario entre reservas.',
  },

  // ==================== CUENTA Y PERFIL ====================
  {
    id: 33,
    category: 'Cuenta',
    question: '¿Cómo cambio la información de mi empresa?',
    answer: 'Ve a la página de Mi Perfil. Allí puedes modificar el nombre de tu negocio, teléfono y dirección. Recuerda guardar los cambios antes de salir.',
  },
  {
    id: 34,
    category: 'Cuenta',
    question: '¿Puedo cambiar mi nombre de usuario?',
    answer: 'No, el nombre de usuario es fijo y se establece durante el registro. Si necesitas cambiar el usuario, deberás crear una nueva cuenta.',
  },
  {
    id: 35,
    category: 'Cuenta',
    question: '¿Cómo cierro sesión?',
    answer: 'Puedes cerrar sesión desde la página de Mi Perfil haciendo clic en el botón "Cerrar sesión", o desde el menú de navegación.',
  },
  {
    id: 36,
    category: 'Cuenta',
    question: '¿Qué hago si olvidé mi contraseña?',
    answer: 'En la página de inicio de sesión, haz clic en "¿Olvidaste tu contraseña?". Necesitarás tu nombre de usuario y el código de recuperación que recibiste durante el registro.',
  },
  {
    id: 37,
    category: 'Cuenta',
    question: '¿Qué es el código de recuperación?',
    answer: 'El código de recuperación es un código único (formato XXXX-XXXX) que se genera durante el registro. Es fundamental guardarlo en un lugar seguro ya que es la única forma de recuperar el acceso a tu cuenta si olvidas la contraseña.',
  },

  // ==================== REGISTRO ====================
  {
    id: 38,
    category: 'Cuenta',
    question: '¿Cómo me registro en el sistema?',
    answer: 'Haz clic en "Registrarse" en la página de inicio de sesión. El proceso tiene 5 pasos: datos de empresa, código de recuperación, horarios laborales, servicios y empleados.',
  },
  {
    id: 39,
    category: 'Cuenta',
    question: '¿Puedo añadir servicios y empleados después del registro?',
    answer: 'Sí, durante el registro puedes añadir los servicios y empleados iniciales, pero luego podrás añadir, editar o eliminar servicios y empleados en cualquier momento desde sus respectivas páginas.',
  },

  // ==================== SISTEMA Y GENERAL ====================
  {
    id: 40,
    category: 'Sistema',
    question: '¿Por qué no veo todas mis reservas?',
    answer: 'Asegúrate de que los filtros estén correctamente configurados. Por defecto, solo se muestran las reservas confirmadas. Revisa el filtro de estado y el rango de fechas seleccionado.',
  },
  {
    id: 41,
    category: 'Sistema',
    question: '¿La búsqueda distingue entre mayúsculas y acentos?',
    answer: 'No, las búsquedas en todo el sistema son insensibles a mayúsculas/minúsculas y acentos. Por ejemplo, "García" encontrará resultados con "garcia" o "GARCIA".',
  },
  {
    id: 42,
    category: 'Sistema',
    question: '¿Puedo eliminar varios registros a la vez?',
    answer: 'Sí, en las páginas de Clientes, Empleados, Servicios, Ausencias y Reservas puedes seleccionar múltiples registros con los checkboxes y eliminarlos o cancelarlos de forma masiva.',
  },
  {
    id: 43,
    category: 'Sistema',
    question: '¿El sistema guarda automáticamente mis cambios?',
    answer: 'No, debes guardar los cambios manualmente haciendo clic en el botón "Guardar" o "Aceptar" en cada formulario. El sistema te avisará si intentas salir con cambios sin guardar.',
  },
  {
    id: 44,
    category: 'Sistema',
    question: '¿Qué navegadores son compatibles?',
    answer: 'El sistema es compatible con las versiones actuales de Chrome, Firefox, Safari y Edge. Para una mejor experiencia, recomendamos usar la última versión de tu navegador.',
  },
  {
    id: 45,
    category: 'Sistema',
    question: '¿Puedo usar el sistema desde el móvil?',
    answer: 'Sí, el sistema está diseñado para ser responsive y adaptarse a diferentes tamaños de pantalla. Puedes acceder desde cualquier dispositivo con un navegador web.',
  },
];

interface PageGuide {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  sections: {
    title: string;
    content: string[];
  }[];
}


const categories = ['Reservas', 'Calendario', 'Clientes', 'Empleados', 'Horarios', 'Servicios', 'Cuenta', 'Sistema'];
const priorities = [
  { value: 'baja', label: 'Baja', color: '#4caf50' },
  { value: 'media', label: 'Media', color: '#ff9800' },
  { value: 'alta', label: 'Alta', color: '#f44336' },
  { value: 'critica', label: 'Crítica', color: '#d32f2f' },
];

const parseMarkdown = (text: string) => {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
};

export default function SupportPageClient() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [ticketDialogOpen, setTicketDialogOpen] = useState(false);
  const [selectedGuide, setSelectedGuide] = useState<PageGuide | null>(null);
  const [ticket, setTicket] = useState<SupportTicket>({
    title: '',
    description: '',
    category: '',
    priority: 'media',
    contactEmail: '',
  });
  const [token, setToken] = useState('');
  const [localId, setLocalId] = useState('');

  const router = useRouter();

  useEffect(() => {
    const storedToken = localStorage.getItem('accessToken');

    if (!storedToken) {
      router.push('/LoginPage');
      return;
    }

    setToken(storedToken);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(GET_LOCAL_ID, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          cache: "no-store"
        });

        if (!response.ok) {
          throw new Error('Error loading local ID');
        }

        const res = await response.json();
        setLocalId(res.localData);
      } catch (error) {
        console.error('Error fetching local ID:', error);
      }
    };

    if (token)
      fetchData();
  }, [token]);

  const filteredFAQs = faqs.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Todas' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSubmitTicket = () => {
    console.log('Ticket submitted:', ticket);
    setTicketDialogOpen(false);
    setTicket({
      title: '',
      description: '',
      category: '',
      priority: 'media',
      contactEmail: '',
    });
    alert('Ticket de soporte enviado correctamente. Te contactaremos pronto.');
  };

  return (
    <Box
      sx={{
        padding: {
          xs: '8px 8px 20px 8px',
          sm: '12px 20px 20px 20px',
        },
        overflowX: "hidden",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          backgroundColor: 'white',
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
          display: 'flex',
          flexDirection: { xs: 'column', md: 'column' },
          alignItems: { xs: 'stretch', md: 'left' },
          justifyContent: 'space-between',
          p: { xs: 1, sm: 1.5, md: 2 },
          mb: { xs: 1, sm: 2 },
          "&:hover": {
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.12)",
          },
        }}
      >
        <Typography variant="h4" component="h1" sx={{ fontSize: '40px', fontWeight: 'light', fontFamily: 'Calibri, sans-serif', mb: 1 }}>
          Soporte Técnico
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Encuentra respuestas a tus preguntas o contacta con nuestro equipo de soporte
        </Typography>


        {/* Informar sobre un problema */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'column' },
            alignItems: { xs: 'stretch', md: 'left' },
            justifyContent: 'space-between',
            p: { xs: 1, sm: 1.5, md: 2 },
            mb: { xs: 1, sm: 2 },
            mt: 4,
          }}
        >
          <Typography variant="h5" sx={{ fontSize: '22px', fontWeight: '600', fontFamily: 'Calibri, sans-serif', mb: 1, borderBottom: '1px solid #000' }}>
            Informar sobre un problema
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 'light', opacity: 0.8 }}>
            Si desea informar sobre un problema o dejar un comentario, contacte con nuestro equipo de soporte técnico. Por favor, incluya una descripción del problema y/o capturas de pantalla y adjunte su identificador de usuario.
          </Typography>
          <Typography variant="body1" sx={{ mt: 3, mb: 2 }}>
            Id. de usuario: {localId}
          </Typography>

          {/* Información de Contacto */}
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <EmailIcon fontSize="small" />
              <Typography variant="body2">
                sergiosalisan@gmail.com
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <PhoneIcon fontSize="small" />
              <Typography variant="body2">
                +34 605 48 86 42
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box sx={{
          display: 'grid',
          //gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' },
          gap: 4,
          flexDirection: { xs: 'column', md: 'column' },
          //alignItems: { xs: 'stretch', md: 'center' },
          //justifyContent: 'space-between',
          p: { xs: 1, sm: 1.5, md: 2 },
          mb: { xs: 1, sm: 2 },
        }}>
          {/* FAQ Section */}
          <Box>
            <Typography variant="h5" sx={{ fontSize: '22px', fontWeight: '600', fontFamily: 'Calibri, sans-serif', mb: 2, borderBottom: '1px solid #000' }}>
              Preguntas Frecuentes
            </Typography>

            {/* Filtros y Búsqueda */}
            <Box sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 2,
              mb: 3
            }}>
              <TextField
                variant="outlined"
                placeholder="Buscar en FAQ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
                sx={{
                  flex: 1,
                  '& .MuiOutlinedInput-root': { borderRadius: 0 }
                }}
              />
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Categoría</InputLabel>
                <Select
                  value={selectedCategory}
                  label="Categoría"
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0 } }}
                >
                  <MenuItem value="Todas">Todas</MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* FAQ List */}
            <Box>
              {filteredFAQs.length === 0 ? (
                <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                  No se encontraron preguntas que coincidan con tu búsqueda.
                </Typography>
              ) : (
                filteredFAQs.map((faq) => (
                  <Accordion
                    key={faq.id}
                    sx={{
                      mb: 1,
                      border: '1px solid #e0e0e0',
                      borderRadius: 0,
                      boxShadow: 'none',
                      '&:before': { display: 'none' }
                    }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{ backgroundColor: '#f8f9fa' }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                        <Typography sx={{ fontWeight: 'medium', flex: 1 }}>
                          {faq.question}
                        </Typography>
                        <Chip
                          label={faq.category}
                          size="small"
                          variant="outlined"
                          sx={{ ml: 2 }}
                        />
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography color="text.secondary">
                        {faq.answer}
                      </Typography>
                    </AccordionDetails>
                  </Accordion>
                ))
              )}
            </Box>
          </Box>
        </Box>
      </Box>

      <Footer />
    </Box>
  );
}