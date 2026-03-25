// Updated EmployeeAbsenceTable.tsx with separate date/time columns and combined sort

"use client";
import React, { useState, useMemo } from 'react';
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Checkbox,
    Typography,
} from '@mui/material';
import { EmployeeAbsence, Employee } from '@/app/components/helpers';
import { formatMadridDateTime } from '@/app/utils/datetime';

interface EmployeeAbsenceTableProps {
    data: EmployeeAbsence[];
    employees: Employee[];
    selectedIds: string[];
    onSelectionChange: (ids: string[]) => void;
    onEditAbsence: (absence: EmployeeAbsence) => void;
    showCheckboxes?: boolean;
}

type SortField = 'employee_name' | 'initial_datetime' | 'final_datetime' | 'reason';
type SortOrder = 'asc' | 'desc';

const EmployeeAbsenceTable: React.FC<EmployeeAbsenceTableProps> = ({
    data,
    employees,
    selectedIds,
    onSelectionChange,
    onEditAbsence,
    showCheckboxes = true,
}) => {
    const [sortField, setSortField] = useState<SortField | null>(null);
    const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

    const getEmployeeName = (employeeId: string): string => {
        const employee = employees.find(e => e.id === employeeId);
        return employee?.name || "Desconocido";
    };

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('asc');
        }
    };

    const sortedData = useMemo(() => {
        if (!sortField) return data;

        return [...data].sort((a, b) => {
            let aValue: any;
            let bValue: any;

            if (sortField === 'employee_name') {
                aValue = getEmployeeName(a.employee_id).toLowerCase();
                bValue = getEmployeeName(b.employee_id).toLowerCase();
            } else if (sortField === 'initial_datetime' || sortField === 'final_datetime') {
                // FECHA + HORA juntas en el ordenamiento
                aValue = new Date(a[sortField]).getTime();
                bValue = new Date(b[sortField]).getTime();
            } else if (sortField === 'reason') {
                aValue = (a.reason || '').toLowerCase();
                bValue = (b.reason || '').toLowerCase();
            }

            if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
    }, [data, sortField, sortOrder, employees]);

    const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.checked) {
            onSelectionChange(sortedData.map(absence => absence.id));
        } else {
            onSelectionChange([]);
        }
    };

    const handleSelectOne = (id: string) => {
        const isSelected = selectedIds.includes(id);
        if (isSelected) {
            onSelectionChange(selectedIds.filter(selectedId => selectedId !== id));
        } else {
            onSelectionChange([...selectedIds, id]);
        }
    };

    const isSelected = (id: string) => selectedIds.includes(id);
    const isAllSelected = sortedData.length > 0 && selectedIds.length === sortedData.length;
    const isIndeterminate = selectedIds.length > 0 && selectedIds.length < sortedData.length;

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
        '&:hover': { backgroundColor: '#e6e9eeff' }
    };

    const SortableHeader = ({ field, children, minWidth, ...props }: {
        field: SortField;
        children: React.ReactNode;
        minWidth?: string;
        [key: string]: any;
    }) => (
        <TableCell
            {...props}
            onClick={() => handleSort(field)}
            sx={{ ...headerStyle, minWidth: minWidth || '100px', ...props.sx }}
        >
            {children}
            {sortField === field && (sortOrder === 'asc' ? ' ↑' : ' ↓')}
        </TableCell>
    );

    return (
        <Box sx={{ overflowX: 'auto', boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)", '&:hover': { boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)" } }}>
            <TableContainer component={Paper} sx={{ maxHeight: "calc(100vh - 145px)", overflowY: "auto", backgroundColor: "transparent", borderRadius: 0, boxShadow: "none" }}>
                <Table sx={{ minWidth: 650 }}>
                    <TableHead>
                        <TableRow>
                            {showCheckboxes && (
                                <TableCell sx={{ ...headerStyle }} padding="checkbox">
                                    <Checkbox
                                        color="primary"
                                        indeterminate={isIndeterminate}
                                        checked={isAllSelected}
                                        onChange={handleSelectAll}
                                        size="small"
                                    />
                                </TableCell>
                            )}

                            <SortableHeader field="employee_name" minWidth="150px">
                                Empleado
                            </SortableHeader>

                            <SortableHeader field="initial_datetime" minWidth="100px">
                                Inicio Fecha
                            </SortableHeader>
                            <SortableHeader field="initial_datetime" minWidth="100px">
                                Inicio Hora
                            </SortableHeader>

                            <SortableHeader field="final_datetime" minWidth="100px">
                                Fin Fecha
                            </SortableHeader>
                            <SortableHeader field="final_datetime" minWidth="100px">
                                Fin Hora
                            </SortableHeader>

                            <SortableHeader field="reason" minWidth="200px">
                                Motivo
                            </SortableHeader>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {sortedData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={showCheckboxes ? 7 : 6} sx={{ textAlign: 'center', py: 4 }}>
                                    <Typography color="text.secondary">No hay ausencias registradas</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedData.map((absence, index) => {
                                const selected = isSelected(absence.id);

                                return (
                                    <TableRow key={absence.id} sx={{ backgroundColor: selected ? 'rgba(25,118,210,0.12)' : index % 2 === 0 ? '#fafafa' : 'white' }}>
                                        {showCheckboxes && (
                                            <TableCell padding="checkbox">
                                                <Checkbox
                                                    color="primary"
                                                    checked={selected}
                                                    onChange={() => handleSelectOne(absence.id)}
                                                    onClick={(e) => e.stopPropagation()}
                                                    size="small"
                                                />
                                            </TableCell>
                                        )}

                                        <TableCell>
                                            <Typography
                                                component="span"
                                                onClick={() => onEditAbsence(absence)}
                                                sx={{ cursor: 'pointer', color: '#1976d2', '&:hover': { textDecoration: 'underline', color: '#1565c0' } }}
                                            >
                                                {getEmployeeName(absence.employee_id)}
                                            </Typography>
                                        </TableCell>

                                        {/* FECHA INICIO */}
                                        <TableCell>
                                            {formatMadridDateTime(absence.initial_datetime, 'DD/MM/YYYY', '-')}
                                        </TableCell>

                                        {/* HORA INICIO */}
                                        <TableCell>
                                            {formatMadridDateTime(absence.initial_datetime, 'HH:mm', '-')}
                                        </TableCell>

                                        {/* FECHA FIN */}
                                        <TableCell>
                                            {formatMadridDateTime(absence.final_datetime, 'DD/MM/YYYY', '-')}
                                        </TableCell>

                                        {/* HORA FIN */}
                                        <TableCell>
                                            {formatMadridDateTime(absence.final_datetime, 'HH:mm', '-')}
                                        </TableCell>

                                        <TableCell>{absence.reason || '-'}</TableCell>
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

export default EmployeeAbsenceTable;
