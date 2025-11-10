import React, { useState } from 'react';
import {
    Box,
    FormControl,
    FormLabel,
    RadioGroup,
    FormControlLabel,
    Radio,
    Card,
    CardContent,
    Typography,
    Chip,
    Grid
} from '@mui/material';
import { PORTONE_CONFIG } from '../config/paymentConfig';

/**
 * PG(결제대행사) 선택 컴포넌트
 */
const PgSelector = ({ selectedPg, onPgChange, disabled = false }) => {
    const [hoveredPg, setHoveredPg] = useState(null);

    const handlePgChange = (event) => {
        onPgChange(event.target.value);
    };

    return (
        <Box sx={{ mb: 3 }}>
            <FormLabel component="legend" sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>
                결제 방법을 선택해주세요
            </FormLabel>

            <RadioGroup
                value={selectedPg}
                onChange={handlePgChange}
                name="pg-selector"
            >
                <Grid container spacing={2}>
                    {PORTONE_CONFIG.AVAILABLE_PGS.map((pg) => (
                        <Grid item xs={12} sm={6} key={pg.id}>
                            <Card
                                sx={{
                                    border: selectedPg === pg.id ? 2 : 1,
                                    borderColor: selectedPg === pg.id ? 'primary.main' : 'grey.300',
                                    cursor: disabled ? 'not-allowed' : 'pointer',
                                    opacity: disabled ? 0.6 : 1,
                                    transition: 'all 0.2s ease-in-out',
                                    '&:hover': {
                                        borderColor: disabled ? 'grey.300' : 'primary.main',
                                        boxShadow: disabled ? 'none' : 2
                                    },
                                    backgroundColor: selectedPg === pg.id ? 'primary.50' : 'background.paper'
                                }}
                                onMouseEnter={() => setHoveredPg(pg.id)}
                                onMouseLeave={() => setHoveredPg(null)}
                                onClick={() => !disabled && onPgChange(pg.id)}
                            >
                                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                                    <FormControlLabel
                                        value={pg.id}
                                        control={
                                            <Radio
                                                disabled={disabled}
                                                sx={{
                                                    color: 'grey.400',
                                                    '&.Mui-checked': {
                                                        color: 'primary.main',
                                                    }
                                                }}
                                            />
                                        }
                                        label={
                                            <Box sx={{ ml: 1 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                                    <Typography
                                                        variant="span"
                                                        sx={{ fontSize: '1.5rem', mr: 1 }}
                                                    >
                                                        {pg.icon}
                                                    </Typography>
                                                    <Typography
                                                        variant="h6"
                                                        sx={{ fontWeight: 600, color: 'text.primary' }}
                                                    >
                                                        {pg.name}
                                                    </Typography>
                                                </Box>

                                                <Typography
                                                    variant="body2"
                                                    sx={{ color: 'text.secondary', mb: 1 }}
                                                >
                                                    {pg.description}
                                                </Typography>

                                                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                                    {pg.methods.map((method) => (
                                                        <Chip
                                                            key={method}
                                                            label={getMethodLabel(method)}
                                                            size="small"
                                                            variant="outlined"
                                                            sx={{
                                                                fontSize: '0.75rem',
                                                                height: '20px',
                                                                borderColor: selectedPg === pg.id ? 'primary.main' : 'grey.400',
                                                                color: selectedPg === pg.id ? 'primary.main' : 'text.secondary'
                                                            }}
                                                        />
                                                    ))}
                                                </Box>
                                            </Box>
                                        }
                                        sx={{
                                            m: 0,
                                            width: '100%',
                                            cursor: disabled ? 'not-allowed' : 'pointer'
                                        }}
                                    />
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </RadioGroup>
        </Box>
    );
};

/**
 * 결제 방법 라벨 변환
 */
const getMethodLabel = (method) => {
    const labels = {
        'card': '신용카드',
        'transfer': '계좌이체',
        'vbank': '가상계좌',
        'phone': '휴대폰',
        'kakaopay': '카카오페이',
        'tosspay': '토스페이'
    };
    return labels[method] || method;
};

export default PgSelector;