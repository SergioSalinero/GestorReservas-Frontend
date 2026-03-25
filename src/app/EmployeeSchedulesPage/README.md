# Página de Gestión de Horarios de Empleados

Esta página permite gestionar los horarios laborales de los empleados con una vista de calendario.

## Características

### Vistas
- **Vista Semanal**: Muestra 7 días (de lunes a domingo)
- **Vista Mensual**: Muestra todos los días del mes actual

### Componentes Principales

#### 1. EmployeeSchedulesPageClient
Componente principal que gestiona el estado y las llamadas a la API.

#### 2. ScheduleGrid
Grid/tabla que muestra:
- Filas: Empleados activos
- Columnas: Días del período seleccionado
- Celdas: Horarios asignados (con formato de rangos horarios)

#### 3. TimeBlocksDialog
Diálogo para gestionar las etiquetas horarias (TimeBlocks):
- Crear nuevas etiquetas con horarios de mañana/tarde
- Editar etiquetas existentes
- Eliminar etiquetas

## Modelo de Datos

### TimeBlocks (Etiquetas Horarias)
Plantillas reutilizables de horarios:
```typescript
{
  id: string;
  morning_opening_time: string | null;  // "09:00"
  morning_closing_time: string | null;   // "13:00"
  afternoon_opening_time: string | null; // "16:00"
  afternoon_closing_time: string | null; // "20:00"
  created_at: string;
  updated_at: string;
}
```

### EmployeeSchedules (Horarios de Empleados)
Asignación de horarios a días específicos de empleados:
```typescript
{
  id: string;
  employee_id: string;
  time_block_id: string;
  date: string;  // "2025-12-11"
  // Redundancia para facilitar consultas externas
  morning_opening_time: string | null;
  morning_closing_time: string | null;
  afternoon_opening_time: string | null;
  afternoon_closing_time: string | null;
  created_at: string;
  updated_at: string;
}
```

## Flujo de Trabajo

1. **Crear Etiquetas Horarias**: Definir los bloques de tiempo comunes (ej: "Turno Mañana", "Turno Completo")
2. **Asignar Horarios**: Hacer click en las celdas del calendario y seleccionar una etiqueta
3. **Sincronización Automática**: Los campos de tiempo se copian automáticamente del TimeBlock al EmployeeSchedule

## Endpoints API

- `GET /api/get_employees` - Obtener lista de empleados
- `GET /api/get_time_blocks` - Obtener etiquetas horarias
- `GET /api/get_employee_schedules?start_date=X&end_date=Y` - Obtener horarios del período
- `POST /api/set_employee_schedule` - Crear horario
- `POST /api/update_employee_schedule` - Actualizar horario
- `POST /api/delete_employee_schedules` - Eliminar horarios

## Estilo

Sigue el diseño estándar de la aplicación:
- Color principal: `#262627ff`
- Sin border radius: `borderRadius: 0`
- Tipografía Material-UI
- Responsive design
