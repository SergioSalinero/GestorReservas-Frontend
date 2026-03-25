import React, { useState, useMemo } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Checkbox,
    Box,
    Typography,
    Paper,
} from "@mui/material";
import { Employee } from "../../components/helpers";
import { useRouter } from "next/navigation";
import { formatMadridDateTime } from "@/app/utils/datetime";

interface EmployeeTableProps {
    data: Employee[];
    selectedIds: Employee[];
    onSelectionChange: (ids: Employee[]) => void;
    onEditEmployee: (employee: Employee) => void;
    showCheckboxes?: boolean;
}

type SortField = 'name' | 'is_active' | 'created_at';
type SortOrder = 'asc' | 'desc';

const EmployeeTable: React.FC<EmployeeTableProps> = ({
    data,
    selectedIds,
    onSelectionChange,
    onEditEmployee,
    showCheckboxes = true,
}) => {
    const [sortField, setSortField] = useState<SortField | null>(null);
    const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

    const router = useRouter();

    // Funciones de ordenamiento
    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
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

            // Manejar casos especiales
            if (sortField === 'created_at') {
                aValue = new Date(aValue).getTime();
                bValue = new Date(bValue).getTime();
            } else if (sortField === 'is_active') {
                aValue = aValue ? 1 : 0;
                bValue = bValue ? 1 : 0;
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

    const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.checked) {
            onSelectionChange(sortedData);
        } else {
            onSelectionChange([]);
        }
    };

    const handleSelectOne = (employee: Employee) => {
        const currentIndex = selectedIds.findIndex(c => c.id === employee.id);
        const newSelected = [...selectedIds];

        if (currentIndex === -1) {
            newSelected.push(employee);
        } else {
            newSelected.splice(currentIndex, 1);
        }

        onSelectionChange(newSelected);
    };

    const isSelected = (id: string) => selectedIds.findIndex(e => e.id === id) !== -1;
    const isAllSelected = sortedData.length > 0 && selectedIds.length === sortedData.length;
    const isIndeterminate = selectedIds.length > 0 && selectedIds.length < sortedData.length;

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
                        "& tr": {
                            height: "40px"
                        },
                        "& td, & th": {
                            padding: "6px 16px",
                            lineHeight: "1.3"
                        },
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
                        "@media (min-width: 769px) and (max-width: 900px) and (orientation: landscape)": {
                            "& th, & td": {
                                padding: "10px 6px",
                                fontSize: "13px"
                            }
                        },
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
                        <TableRow sx={{borderBottom: '1px solid #000000ff'}}>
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
                                field="name"
                                minWidth="200px"
                            >
                                Nombre
                            </SortableHeader>
                            <SortableHeader
                                field="is_active"
                                minWidth="100px"
                            >
                                Estado
                            </SortableHeader>
                            <SortableHeader
                                field="created_at"
                                minWidth="130px"
                            >
                                Fecha de creación
                            </SortableHeader>
                            <TableCell></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {sortedData.length === 0 ? (
                            <TableRow
                                sx={{
                                    borderBottom: '1px solid #e0e0e0',
                                }}
                            >
                                <TableCell colSpan={showCheckboxes ? 4 : 3} sx={{ textAlign: 'center', py: 4 }}>
                                    <Typography color="text.secondary">
                                        No hay empleados para mostrar
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedData.map((employee, index) => {
                                const isEvenRow = index % 2 === 0;
                                const selected = isSelected(employee.id);

                                return (
                                    <TableRow
                                        key={employee.id}
                                        className={selected ? 'selected' : ''}
                                        sx={{
                                            borderBottom: '1px solid #000000ff',
                                            backgroundColor: selected
                                                ? 'rgba(25, 118, 210, 0.12)'
                                                : isEvenRow
                                                    ? '#fafafa'
                                                    : 'white',
                                            transition: 'background-color 0.3s ease',
                                            "&:hover": {
                                                backgroundColor: selected
                                                    ? 'rgba(25, 118, 210, 0.18)'
                                                    : '#e3f2fd',
                                            },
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
                                                sx={{
                                                    transition: 'background-color 0.3s ease',
                                                    padding: '4px 8px',
                                                    '@media (max-width: 480px), (max-width: 768px) and (orientation: portrait)': {
                                                        padding: '4px 8px',
                                                        height: 'auto'
                                                    }
                                                }}
                                            >
                                                <Checkbox
                                                    color="primary"
                                                    checked={selected}
                                                    onChange={() => handleSelectOne(employee)}
                                                    sx={{
                                                        '&.Mui-checked': {
                                                            color: '#1F2937',
                                                        },
                                                    }}
                                                    size="small"
                                                />
                                            </TableCell>
                                        )}
                                        <TableCell
                                            sx={{
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            <Typography
                                                component="span"
                                                onClick={() => onEditEmployee(employee)}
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
                                                {employee.name}
                                            </Typography>
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                color: employee.is_active ? '#2e7d32' : '#d32f2f',
                                                fontWeight: 600,
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            {employee.is_active ? 'Activo' : 'Inactivo'}
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            {formatMadridDateTime(employee.created_at, 'DD/MM/YYYY')}
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            <Typography
                                                component="span"
                                                onClick={() => {
                                                    router.push(`/EmployeeAbsencePage?employeeId=${employee.id}`);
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
                                                Ausencias
                                            </Typography>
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
};

export default EmployeeTable;
