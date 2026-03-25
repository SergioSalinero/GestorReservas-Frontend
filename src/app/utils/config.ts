const API_HOST = process.env.NEXT_PUBLIC_API_HOST;

if (!API_HOST) {
  throw new Error("Falta la variable de entorno NEXT_PUBLIC_API_HOST");
}


export const POST_LOGIN = `${API_HOST}/api/login`;
export const POST_SIGNUP = `${API_HOST}/api/signup`;
export const GET_LOCAL_BY_NAME = `${API_HOST}/api/get_local_by_name`;
export const POST_VERIFY_PASSWORD_RECOVERY_CODE = `${API_HOST}/api/verify_password_recovery_code`;
export const POST_RESET_PASSWORD = `${API_HOST}/api/reset_password`;


export const GET_LOCAL_NAME = `${API_HOST}/api/get_local_name`;
export const GET_LOCAL_DATA = `${API_HOST}/api/get_local_data`;
export const POST_LOCAL_DATA = `${API_HOST}/api/set_local_data`;
export const GET_LOCAL_ID = `${API_HOST}/api/get_local_id`;


export const GET_RESERVATIONS = `${API_HOST}/api/get_reservations`;
export const POST_VALIDATE_RESERVATION = `${API_HOST}/api/validate_reservation`;
export const POST_RESERVATION = `${API_HOST}/api/insert_reservation`;
export const POST_EDIT_RESERVATION = `${API_HOST}/api/edit_reservation`;
export const POST_CANCEL_RESERVATIONS = `${API_HOST}/api/cancel_reservations`;


export const GET_CUSTOMERS = `${API_HOST}/api/get_customers`;
export const GET_CUSTOMER_BY_ID = `${API_HOST}/api/get_customer`;
export const POST_CUSTOMER = `${API_HOST}/api/set_customer`;
export const POST_EDIT_CUSTOMER = `${API_HOST}/api/update_customer`;
export const POST_DELETE_CUSTOMERS = `${API_HOST}/api/delete_customers`;


export const GET_SERVICES = `${API_HOST}/api/get_services`;
export const GET_SERVICE_BY_ID = `${API_HOST}/api/get_service`;
export const POST_SERVICE = `${API_HOST}/api/set_service`;
export const POST_EDIT_SERVICE = `${API_HOST}/api/update_service`;
export const POST_DELETE_SERVICES = `${API_HOST}/api/delete_services`;


export const GET_EMPLOYEES = `${API_HOST}/api/get_employees`;
export const GET_EMPLOYEE_BY_ID = `${API_HOST}/api/get_employee`;
export const POST_EMPLOYEE = `${API_HOST}/api/set_employee`;
export const POST_EDIT_EMPLOYEE = `${API_HOST}/api/update_employee`;
export const POST_DELETE_EMPLOYEES = `${API_HOST}/api/delete_employees`;


export const GET_EMPLOYEE_ABSENCES = `${API_HOST}/api/get_employee_absences`;
export const POST_EMPLOYEE_ABSENCE = `${API_HOST}/api/set_employee_absence`;
export const POST_EDIT_EMPLOYEE_ABSENCE = `${API_HOST}/api/update_employee_absence`;
export const POST_DELETE_EMPLOYEE_ABSENCES = `${API_HOST}/api/delete_employee_absences`;


export const GET_SCHEDULES = `${API_HOST}/api/get_schedules`;
export const POST_SHCHEULE = `${API_HOST}/api/set_schedule`;
export const GET_SPECIAL_SCHEDULES = `${API_HOST}/api/get_special_schedules`;
export const POST_SPECIAL_SCHEDULE = `${API_HOST}/api/set_special_schedule`;
export const POST_SPECIAL_SCHEDULES = `${API_HOST}/api/set_special_schedules`;
export const POST_DELETE_SPECIAL_SCHEDULE = `${API_HOST}/api/delete_special_schedules`;


export const GET_TIME_BLOCKS = `${API_HOST}/api/get_time_blocks`;
export const POST_TIME_BLOCK = `${API_HOST}/api/set_time_block`;
export const POST_EDIT_TIME_BLOCK = `${API_HOST}/api/update_time_block`;
export const POST_DELETE_TIME_BLOCKS = `${API_HOST}/api/delete_time_block`;


export const GET_EMPLOYEE_SCHEDULES = `${API_HOST}/api/get_employee_schedules`;
export const POST_EMPLOYEE_SCHEDULE = `${API_HOST}/api/set_employee_schedule`;
export const POST_EDIT_EMPLOYEE_SCHEDULE = `${API_HOST}/api/update_employee_schedule`;
export const POST_DELETE_EMPLOYEE_SCHEDULE = `${API_HOST}/api/delete_employee_schedule`;
export const POST_COPY_WEEK_EMPLOYEE_SCHEDULES = `${API_HOST}/api/copy_week_employee_schedules`;
