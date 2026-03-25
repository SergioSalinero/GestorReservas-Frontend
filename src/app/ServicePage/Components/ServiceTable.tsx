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
import { Service } from "../../components/helpers";
import { formatMadridDateTime } from "@/app/utils/datetime";

interface ServiceTableProps {
    data: Service[];
    selectedIds: Service[];
    onSelectionChange: (ids: Service[]) => void;
    onEditService: (service: Service) => void;
    showCheckboxes?: boolean;
}

type SortField = 'name' | 'duration_minutes' | 'price' | 'is_active' | 'created_at';
type SortOrder = 'asc' | 'desc';

const ServiceTable: React.FC<ServiceTableProps> = ({
    data,
    selectedIds,
    onSelectionChange,
    onEditService,
    showCheckboxes = true,
}) => {
    const [sortField, setSortField] = useState<SortField | null>(null);
    const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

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

    const handleSelectOne = (service: Service) => {
        const currentIndex = selectedIds.findIndex(c => c.id === service.id);
        const newSelected = [...selectedIds];

        if (currentIndex === -1) {
            newSelected.push(service);
        } else {
            newSelected.splice(currentIndex, 1);
        }

        onSelectionChange(newSelected);
    };

    const isSelected = (id: string) => selectedIds.findIndex(s => s.id === id) !== -1;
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

    // No usar vista móvil especial, siempre mostrar tabla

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
                                field="name"
                                minWidth="150px"
                            >
                                Nombre
                            </SortableHeader>
                            <SortableHeader
                                field="duration_minutes"
                                minWidth="120px"
                            >
                                Duración (min)
                            </SortableHeader>
                            <SortableHeader
                                field="price"
                                minWidth="110px"
                            >
                                Precio (€)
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
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {sortedData.length === 0 ? (
                            <TableRow
                                sx={{
                                    borderBottom: '1px solid #e0e0e0',
                                }}
                            >
                                <TableCell colSpan={showCheckboxes ? 6 : 5} sx={{ textAlign: 'center', py: 4 }}>
                                    <Typography color="text.secondary">
                                        No hay servicios para mostrar
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedData.map((service, index) => {
                                const isEvenRow = index % 2 === 0;
                                const selected = isSelected(service.id);

                                return (
                                    <TableRow
                                        key={service.id}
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
                                                    onChange={() => handleSelectOne(service)}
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
                                                onClick={() => onEditService(service)}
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
                                                {service.name}
                                            </Typography>
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            {service.duration_minutes}
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            {Number(service.price).toFixed(2)}
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                color: service.is_active ? '#2e7d32' : '#d32f2f',
                                                fontWeight: 600,
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            {service.is_active ? 'Activo' : 'Inactivo'}
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                transition: 'background-color 0.3s ease'
                                            }}
                                        >
                                            {formatMadridDateTime(service.created_at, 'DD/MM/YYYY')}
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

export default ServiceTable;
