import React, { useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Box,
  Checkbox
} from "@mui/material";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import 'dayjs/locale/es';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isSameOrBefore);

import {
  Reservation,
  Customer,
  formatPhoneNumber,
  getStatusLabel,
  Service,
  Employee
} from "@/app/components/helpers";
import { parseMadridDateTime } from "@/app/utils/datetime";

interface Props {
  data: Reservation[];
  selectedIds: string[];
  onSelectionChange: (selectedIds: string[]) => void;
  onEditReservation?: (reservation: Reservation) => void;
  onEditCustomer?: (customer: Customer) => void;
  onEditService?: (service: Service) => void;
  onEditEmployee?: (employee: Employee) => void;
  showCheckboxes?: boolean;
}

type SortField = 'name' | 'phone_number' | 'initial_datetime' | 'final_datetime' | 'service_name' | 'employee_name' | 'status';
type SortOrder = 'asc' | 'desc';

export default function ReservationTable({ data, selectedIds, onSelectionChange, onEditReservation, onEditCustomer, onEditService, onEditEmployee, showCheckboxes = true }: Props) {
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // Funciones de ordenamiento
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Si es el mismo campo, cambiar orden
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      // Si es un campo diferente, ordenar ascendente
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Datos ordenados
  const sortedData = useMemo(() => {
    if (!sortField) return data;

    return [...data].sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      // Manejar casos especiales para fechas y horas
      if (sortField === 'initial_datetime' || sortField === 'final_datetime') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      } else if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) {
        return sortOrder === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortOrder === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [data, sortField, sortOrder]);

  // Funciones de selección
  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const allIds = sortedData.map(reservation => reservation.id);
      onSelectionChange(allIds);
    } else {
      onSelectionChange([]);
    }
  };

  const handleSelectOne = (id: string) => {
    const currentIndex = selectedIds.indexOf(id);
    const newSelected = [...selectedIds];

    if (currentIndex === -1) {
      newSelected.push(id);
    } else {
      newSelected.splice(currentIndex, 1);
    }

    onSelectionChange(newSelected);
  };

  const isSelected = (id: string) => selectedIds.indexOf(id) !== -1;
  const isAllSelected = sortedData.length > 0 && selectedIds.length === sortedData.length;
  const isIndeterminate = selectedIds.length > 0 && selectedIds.length < sortedData.length;

  // Unificamos la visualización a Europe/Madrid en todas las pantallas
  const convertToDisplayTime = (datetime: string) => {
    return parseMadridDateTime(datetime);
  };

  // Estilo estándar para headers
  const headerStyle = {
    fontSize: '15px',
    position: 'sticky',
    top: 0,
    backgroundColor: 'white',
    zIndex: 100,
    borderBottom: '1px solid #000000ff',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    cursor: 'pointer',
    userSelect: 'none',
    '&:hover': {
      backgroundColor: '#e6e9eeff',
    }
  };

  // Componente para encabezado ordenable
  const SortableHeader = ({ field, children, minWidth, ...props }: {
    field: SortField;
    children: React.ReactNode;
    minWidth?: string;
    [key: string]: any;
  }) => (
    <TableCell
      {...props}
      onClick={() => handleSort(field)}
      sx={{
        ...headerStyle,
        minWidth: minWidth || '100px',
        ...props.sx
      }}
    >
      {children}
      {sortField === field && (
        sortOrder === 'asc' ? ' ↑' : ' ↓'
      )}
    </TableCell>
  );


  return (
    <Box
      sx={{
        overflowX: 'auto',
      }}
    >
      <TableContainer
        component={Paper}
        sx={{
          overflowX: "auto",
          maxHeight: "calc(100vh - 145px)",
          overflowY: "auto",
          backgroundColor: "transparent",
          borderRadius: 0,
          boxShadow: "none"
        }}
      >
        <Table
          sx={{
            minWidth: 650,
            // Estilos globales para filas más compactas
            "& tr": {
              height: "40px"
            },
            "& td, & th": {
              padding: "6px 16px",
              lineHeight: "1.3"
            },
            // Responsividad para móviles verticales únicamente
            "@media (max-width: 480px), (max-width: 768px) and (orientation: portrait)": {
              minWidth: "100%",
              "& th, & td": {
                padding: "8px 4px",
                fontSize: "12px",
                lineHeight: "1.2"
              },
              "& th": {
                fontSize: "13px",
                fontWeight: "600"
              }
            },
            // Móviles en horizontal - usar tabla normal pero más compacta
            "@media (min-width: 481px) and (max-width: 768px) and (orientation: landscape)": {
              minWidth: "100%",
              "& th, & td": {
                padding: "8px 4px",
                fontSize: "12px",
                lineHeight: "1.2"
              },
              "& th": {
                fontSize: "11px",
                fontWeight: "600"
              }
            },
            // Tablets en horizontal - tabla normal con padding reducido
            "@media (min-width: 769px) and (max-width: 900px) and (orientation: landscape)": {
              "& th, & td": {
                padding: "10px 6px",
                fontSize: "13px"
              }
            },
            // Mejorar responsividad para tablets (vertical y horizontal)
            "@media (min-width: 769px) and (max-width: 1024px)": {
              "& tr": {
                height: "36px !important",
                "& td": {
                  height: "36px !important",
                  paddingTop: "6px",
                  paddingBottom: "6px",
                  fontSize: "14px"
                }
              },
              "& td": {
                fontSize: "14px",
                paddingTop: "6px",
                paddingBottom: "6px",
                minHeight: "36px"
              }
            },
            // Responsividad específica para pantallas grandes (portátiles y desktop)
            "@media (min-width: 1025px)": {
              "& tr": {
                height: "32px !important",
                "& td": {
                  height: "32px !important",
                  paddingTop: "4px",
                  paddingBottom: "4px",
                  fontSize: "14px"
                }
              },
              "& td": {
                fontSize: "14px",
                paddingTop: "4px",
                paddingBottom: "4px",
                minHeight: "32px"
              }
            }
          }}
        >
          <TableHead>
            <TableRow>
              {showCheckboxes && (
                <TableCell
                  padding="checkbox"
                  sx={{
                    position: 'sticky',
                    top: 0,
                    backgroundColor: 'white',
                    zIndex: 100,
                    borderBottom: '1px solid #000000ff',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    padding: '4px 8px'
                  }}
                >
                  <Checkbox
                    color="primary"
                    indeterminate={isIndeterminate}
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    size="small"
                    sx={{
                      '&.Mui-checked': {
                        color: '#1F2937',
                      },
                      '&.MuiCheckbox-indeterminate': {
                        color: '#1F2937',
                      },
                    }}
                  />
                </TableCell>
              )}
              <SortableHeader
                field="initial_datetime"
                minWidth="120px"
              >
                Fecha
              </SortableHeader>
              <SortableHeader
                field="initial_datetime"
                minWidth="120px"
              >
                Hora inicio
              </SortableHeader>
              <SortableHeader
                field="final_datetime"
                minWidth="110px"
              >
                Hora fin
              </SortableHeader>
              <SortableHeader
                field="name"
                minWidth="200px"
              >
                Nombre
              </SortableHeader>
              <SortableHeader
                field="phone_number"
                minWidth="160px"
              >
                Teléfono
              </SortableHeader>
              <SortableHeader
                field="service_name"
                minWidth="200px"
              >
                Servicio
              </SortableHeader>
              <SortableHeader
                field="employee_name"
                minWidth="200px"
              >
                Empleado
              </SortableHeader>
              <SortableHeader
                field="status"
                minWidth="110px"
              >
                Estado
              </SortableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedData.length === 0 ? (
              <TableRow
                sx={{
                  borderBottom: '1px solid #e0e0e0',
                }}
              >
                <TableCell colSpan={showCheckboxes ? 9 : 8} sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="text.secondary">
                    No se encontraron reservas
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              sortedData.map((r, index) => {
                const initialDate = convertToDisplayTime(r.initial_datetime);
                const finalDate = convertToDisplayTime(r.final_datetime);
                const isEvenRow = index % 2 === 0;

                if (!initialDate || !finalDate) {
                  return null;
                }

                return (
                  <TableRow
                    key={r.id}
                    className={isSelected(r.id) ? 'selected' : ''}
                    sx={{
                      borderBottom: '1px solid #000000ff',
                      backgroundColor: isSelected(r.id)
                        ? 'rgba(25, 118, 210, 0.12)' // Color azul claro para seleccionadas
                        : isEvenRow
                          ? '#fafafa' // Color gris muy claro para filas pares
                          : 'white', // Blanco para filas impares
                      transition: 'background-color 0.3s ease',
                      "&:hover": {
                        backgroundColor: isSelected(r.id)
                          ? 'rgba(25, 118, 210, 0.18)' // Hover más intenso para seleccionadas
                          : '#e3f2fd', // Azul muy claro para hover
                      },
                      // Solo aplicar altura automática en móviles verticales
                      '@media (max-width: 480px), (max-width: 768px) and (orientation: portrait)': {
                        height: 'auto',
                        '& td': {
                          height: 'auto'
                        }
                      }
                    }}
                  >
                    {showCheckboxes && (
                      <TableCell
                        padding="checkbox"
                        data-label=""
                        sx={{
                          transition: 'background-color 0.3s ease',
                          padding: '4px 8px',
                          // Solo aplicar estilos especiales en móviles verticales
                          '@media (max-width: 480px), (max-width: 768px) and (orientation: portrait)': {
                            padding: '4px 8px',
                            height: 'auto'
                          }
                        }}
                      >
                        <Checkbox
                          color="primary"
                          checked={isSelected(r.id)}
                          onChange={() => handleSelectOne(r.id)}
                          sx={{
                            '&.Mui-checked': {
                              color: '#1F2937',
                            },
                            '&.MuiCheckbox-indeterminate': {
                              color: '#1F2937',
                            },
                          }}
                          size="small"
                        />
                      </TableCell>
                    )}
                    <TableCell
                      data-label="Nombre"
                      sx={{
                        transition: 'background-color 0.3s ease'
                      }}
                    >
                      <Typography
                        component="span"
                        onClick={() =>
                          onEditReservation &&
                          onEditReservation({
                            ...r,
                            initial_datetime: r.initial_datetime,
                            final_datetime: r.final_datetime,
                          })
                        }
                        sx={{
                          cursor: 'pointer',
                          color: '#1976d2',
                          textDecoration: 'none',
                          '&:hover': {
                            textDecoration: 'underline',
                            color: '#1565c0'
                          },
                          fontWeight: 500
                        }}
                      >
                        {initialDate.format("DD-MM-YYYY")}
                      </Typography>
                    </TableCell>
                    <TableCell
                      data-label="Día"
                      sx={{
                        transition: 'background-color 0.3s ease'
                      }}
                    >{initialDate.format("HH:mm")}
                    </TableCell>
                    <TableCell
                      data-label="Hora inicio"
                      sx={{
                        transition: 'background-color 0.3s ease'
                      }}
                    >{finalDate.format("HH:mm")}
                    </TableCell>
                    <TableCell
                      data-label="Hora final"
                      sx={{
                        transition: 'background-color 0.3s ease'
                      }}
                    >
                      <Typography
                        component="span"
                        onClick={() => {
                          const customer = {
                            id: r.customer_id,
                            name: "",
                            phone_number: 0,
                            num_warnings: 0,
                            is_blocked: false,
                            blocked_reason: "",
                            blocked_at: "",
                            created_at: "",
                            updated_at: ""
                          }

                          onEditCustomer &&
                            onEditCustomer(customer)
                        }}
                        sx={{
                          cursor: 'pointer',
                          color: '#1976d2',
                          textDecoration: 'none',
                          '&:hover': {
                            textDecoration: 'underline',
                            color: '#1565c0'
                          },
                          fontWeight: 500
                        }}
                      >
                        {r.name}
                      </Typography>
                    </TableCell>
                    <TableCell
                      data-label="Teléfono"
                      sx={{
                        transition: 'background-color 0.3s ease'
                      }}
                    >{formatPhoneNumber(r.phone_number)}
                    </TableCell>
                    <TableCell
                      data-label="Servicio"
                      sx={{
                        transition: 'background-color 0.3s ease'
                      }}
                    >
                      <Typography
                        component="span"
                        onClick={() => {
                          const service = {
                            id: r.service_id,
                            name: "",
                            duration_minutes: 0,
                            price: 0,
                            is_active: true,
                            created_at: "",
                            updated_at: ""
                          }

                          onEditService &&
                            onEditService(service)
                        }}
                        sx={{
                          cursor: 'pointer',
                          color: '#1976d2',
                          textDecoration: 'none',
                          '&:hover': {
                            textDecoration: 'underline',
                            color: '#1565c0'
                          },
                          fontWeight: 500
                        }}
                      >
                        {r.service_name}
                      </Typography>
                    </TableCell>
                    <TableCell
                      data-label="Empleado"
                      sx={{
                        transition: 'background-color 0.3s ease'
                      }}
                    >
                    <Typography
                        component="span"
                        onClick={() => {
                          const employee = {
                            id: r.employee_id,
                            name: "",
                            is_active: true,
                            created_at: "",
                            updated_at: ""
                          }

                          onEditEmployee &&
                            onEditEmployee(employee)
                        }}
                        sx={{
                          cursor: 'pointer',
                          color: '#1976d2',
                          textDecoration: 'none',
                          '&:hover': {
                            textDecoration: 'underline',
                            color: '#1565c0'
                          },
                          fontWeight: 500
                        }}
                      >
                        {r.employee_name}
                      </Typography>
                    </TableCell>
                    <TableCell
                      data-label="Estado"
                      sx={{
                        color:
                          r.status === 'confirmed'
                            ? '#2e7d32'
                            : r.status === 'cancelled'
                              ? '#d32f2f'
                              : '#1976d2',
                        fontWeight: 600,
                        transition: 'background-color 0.3s ease'
                      }}
                    >
                      {getStatusLabel(r.status)}
                    </TableCell>

                  </TableRow>
                );
              })
            )}
          </TableBody>

        </Table>
      </TableContainer>
    </Box>
  );
}
