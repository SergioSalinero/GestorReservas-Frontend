import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Divider,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/CancelOutlined";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import FilterAltOutlinedIcon from "@mui/icons-material/FilterAltOutlined";
import SearchIcon from "@mui/icons-material/Search";

interface ReservationHelpDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function ReservationHelpDialog({
  open,
  onClose,
}: ReservationHelpDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      sx={{
        "& .MuiDialog-paper": {
          borderRadius: 0,
          maxHeight: "90vh",
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#f5f5f5",
          borderBottom: "1px solid #ddd",
        }}
      >
        <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
          📖 Ayuda - Gestión de Reservas
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="body1" sx={{ mb: 2, color: "#666" }}>
            Esta página te permite gestionar todas las reservas de tu negocio.
            A continuación se explican las funcionalidades disponibles:
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Sección: Búsqueda */}
        <Box sx={{ mb: 3 }}>
          <Typography
            variant="h6"
            sx={{ mb: 1, fontWeight: 600, display: "flex", alignItems: "center", gap: 1 }}
          >
            <SearchIcon /> Búsqueda de Reservas
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, pl: 4 }}>
            • <strong>Campo de búsqueda:</strong> Puedes buscar reservas utilizando
            el campo de texto en la parte superior derecha.
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, pl: 4 }}>
            • <strong>Selector de campo:</strong> Utiliza el menú desplegable junto
            al campo de búsqueda para filtrar por:
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5, pl: 6 }}>
            - <strong>Todos:</strong> Busca en todos los campos
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5, pl: 6 }}>
            - <strong>Nombre:</strong> Busca por nombre del cliente
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5, pl: 6 }}>
            - <strong>Teléfono:</strong> Busca por número de teléfono
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5, pl: 6 }}>
            - <strong>Servicio:</strong> Busca por nombre del servicio
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5, pl: 6 }}>
            - <strong>Empleado:</strong> Busca por nombre del empleado
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5, pl: 6 }}>
            - <strong>Estado:</strong> Busca por estado (confirmada, cancelada)
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5, pl: 6 }}>
            - <strong>Fecha:</strong> Busca por fecha (formato DD-MM-YYYY)
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5, pl: 6 }}>
            - <strong>Hora inicio/fin:</strong> Busca por horario (formato HH:MM)
          </Typography>
          <Typography variant="body2" sx={{ mt: 1, pl: 4, fontStyle: "italic", color: "#666" }}>
            💡 Presiona <strong>Escape</strong> para limpiar rápidamente el campo de búsqueda.
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Sección: Filtros */}
        <Box sx={{ mb: 3 }}>
          <Typography
            variant="h6"
            sx={{ mb: 1, fontWeight: 600, display: "flex", alignItems: "center", gap: 1 }}
          >
            <FilterAltOutlinedIcon /> Filtros Avanzados
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, pl: 4 }}>
            • Haz clic en el botón <strong>"Filtros"</strong> para acceder a opciones
            de filtrado adicionales.
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, pl: 4 }}>
            • <strong>Estado:</strong> Filtra las reservas por estado (Todas, Confirmadas, Canceladas).
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, pl: 4 }}>
            • <strong>Rango de fechas:</strong> Define una fecha de inicio y fin para
            ver reservas en un período específico.
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Sección: Acciones principales */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
            🎯 Acciones Principales
          </Typography>

          <Box sx={{ pl: 2, mb: 2 }}>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}
            >
              <AddIcon fontSize="small" /> Nueva Reserva
            </Typography>
            <Typography variant="body2" sx={{ pl: 4, mb: 1 }}>
              Crea una nueva reserva seleccionando cliente, servicio, empleado, fecha y
              hora. El sistema validará la disponibilidad automáticamente.
            </Typography>
          </Box>

          <Box sx={{ pl: 2, mb: 2 }}>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}
            >
              <EditIcon fontSize="small" /> Editar Reserva
            </Typography>
            <Typography variant="body2" sx={{ pl: 4, mb: 1 }}>
              Selecciona una reserva de la tabla (marcando la casilla) y haz clic en
              "Editar" para modificar sus datos. Solo puedes editar una reserva a la vez.
            </Typography>
          </Box>

          <Box sx={{ pl: 2, mb: 2 }}>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}
            >
              <DeleteIcon fontSize="small" /> Cancelar Reserva(s)
            </Typography>
            <Typography variant="body2" sx={{ pl: 4, mb: 1 }}>
              Selecciona una o más reservas y haz clic en "Cancelar" para cancelarlas.
              Se te pedirá confirmación antes de proceder.
            </Typography>
          </Box>

          <Box sx={{ pl: 2, mb: 2 }}>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}
            >
              <CalendarTodayIcon fontSize="small" /> Abrir Calendario
            </Typography>
            <Typography variant="body2" sx={{ pl: 4, mb: 1 }}>
              Visualiza todas las reservas en formato de calendario para una mejor
              gestión temporal. Desde el calendario también puedes crear y editar reservas.
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Sección: Tabla de reservas */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
            📊 Tabla de Reservas
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, pl: 4 }}>
            • <strong>Selección múltiple:</strong> Usa las casillas para seleccionar
            varias reservas a la vez y realizar acciones en lote.
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, pl: 4 }}>
            • <strong>Columnas:</strong> La tabla muestra nombre del cliente, teléfono,
            servicio, empleado, fecha, horario y estado de cada reserva.
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, pl: 4 }}>
            • <strong>Enlaces rápidos:</strong> Haz clic en los nombres (cliente, servicio,
            empleado) para ver y editar sus detalles.
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, pl: 4 }}>
            • <strong>Estados de color:</strong> Las reservas confirmadas aparecen en
            verde, las canceladas en rojo.
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Sección: Menú móvil */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
            📱 Versión Móvil
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, pl: 4 }}>
            En dispositivos móviles y tablets, todas las acciones están disponibles
            en el menú desplegable (icono de tres puntos verticales).
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Sección: Consejos */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
            💡 Consejos Útiles
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, pl: 4 }}>
            • Utiliza el calendario para tener una vista general de las reservas del día/semana.
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, pl: 4 }}>
            • Combina búsqueda y filtros para encontrar reservas específicas rápidamente.
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, pl: 4 }}>
            • Las fechas por defecto muestran reservas desde hoy en adelante.
          </Typography>
          <Typography variant="body2" sx={{ mb: 1, pl: 4 }}>
            • Puedes editar clientes, servicios y empleados directamente desde esta página
            haciendo clic en sus nombres.
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, backgroundColor: "#f5f5f5" }}>
        <Button
          onClick={onClose}
          variant="contained"
          sx={{
            borderRadius: 0,
            backgroundColor: "#000",
            color: "#fff",
            textTransform: "none",
            "&:hover": {
              backgroundColor: "#333",
            },
          }}
        >
          Entendido
        </Button>
      </DialogActions>
    </Dialog>
  );
}
