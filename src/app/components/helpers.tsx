export type Company = {
  username: string;
  name: string;
  password: string;
  confirmPassword: string;
  phone_number: string;
  address: string;
  num_employees: number;
  is_service_active: boolean;
  created_at: string;
  updated_at: string;
}

export type Customer = {
  id: string;
  name: string;
  phone_number: number;
  num_warnings: number;
  is_blocked: boolean;
  blocked_reason: string;
  blocked_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Service = {
  id: string;
  name: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Employee = {
  id: string;
  name: string;
  created_at: string;
  is_active: boolean;
  updated_at: string;
};

export type Reservation = {
  id: string;
  local_id: string;
  customer_id: string;
  service_id: string;
  employee_id: string;
  name: string;
  phone_number: number;
  service_name: string;
  employee_name: string;
  initial_datetime: string;
  final_datetime: string;
  status: "confirmed" | "cancelled" | "completed";
  created_at: string;
  updated_at: string;
};

export type Schedules = {
  id: number,
  day: string,
  morning_opening_time: string,
  morning_closing_time: string,
  afternoon_opening_time: string,
  afternoon_closing_time: string,
  is_closed: boolean,
  updated_at: string
}

export type SpecialSchedules = {
  id: number,
  date: string,
  morning_opening_time: string | null,
  morning_closing_time: string | null,
  afternoon_opening_time: string | null,
  afternoon_closing_time: string | null,
  is_closed: boolean,
  reason: string,
  updated_at: string
}

export type EmployeeAbsence = {
  id: string;
  employee_id: string;
  initial_datetime: string;
  final_datetime: string;
  reason: string;
  created_at: string;
  updated_at: string;
}

export type TimeBlocks = {
  id: string;
  morning_opening_time: string | null;
  morning_closing_time: string | null;
  afternoon_opening_time: string | null;
  afternoon_closing_time: string | null;
  color: string;
  created_at: string;
  updated_at: string;
}

export type EmployeeSchedules = {
  id: string;
  employee_id: string;
  time_block_id: string | null;
  date: string;
  morning_opening_time: string | null;
  morning_closing_time: string | null;
  afternoon_opening_time: string | null;
  afternoon_closing_time: string | null;
  created_at: string;
  updated_at: string;
}

export function formatTime(date: Date): string {
  return date.toLocaleString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(date: Date): string {
  return date.toLocaleString("es-ES", {
    day: "2-digit",
    month: "long",
  });
}

export function formatPhoneNumber(phone: number | string): string {
  if (!phone) return '';

  // Limpiamos todos los caracteres que no sean dígitos
  const digits = phone.toString().replace(/\D/g, '');

  if (digits.length <= 9) {
    // Número normal, rellenamos con ceros a la izquierda si hace falta
    const cleaned = digits.padStart(9, '0');
    return cleaned.replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4');
  } else {
    // Número con extensión / prefijo
    const extra = digits.slice(0, digits.length - 9); // dígitos extra
    const mainNumber = digits.slice(-9).padStart(9, '0'); // últimos 9 dígitos

    // Tomamos los dos primeros de los extra para poner + delante
    const prefix = extra.slice(0, 2);

    return `+${prefix} ${mainNumber.replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4')}`;
  }
}



const statusLabels: Record<Reservation["status"], string> = {
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  completed: "Completada",
};

export const getStatusLabel = (status: Reservation["status"]): string => {
  return statusLabels[status] || status;
};

export const formatTimeBlock = (time: string): string => {
  return time.slice(0, 5);
};

export const formatTimeBlockLabel = (block: TimeBlocks): string => {
  const parts: string[] = [];

  if (block.morning_opening_time && block.morning_closing_time) {
    parts.push(`${formatTimeBlock(block.morning_opening_time)}-${formatTimeBlock(block.morning_closing_time)}`);
  }

  if (block.afternoon_opening_time && block.afternoon_closing_time) {
    parts.push(`${formatTimeBlock(block.afternoon_opening_time)}-${formatTimeBlock(block.afternoon_closing_time)}`);
  }

  return parts.join(" / ");
};
