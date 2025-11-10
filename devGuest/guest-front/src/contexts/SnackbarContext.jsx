import React, { createContext, useState, useContext } from 'react';
import { Snackbar, Alert } from '@mui/material';

const SnackbarContext = createContext();

export const useSnackbar = () => {
    const context = useContext(SnackbarContext);
    if (!context) {
        throw new Error('useSnackbar must be used within a SnackbarProvider');
    }
    return context;
};

export const SnackbarProvider = ({ children }) => {
    const [snackbar, setSnackbarState] = useState({
        open: false,
        message: '',
        severity: 'success',
    });

    const setSnackbar = ({ open, message, severity }) => {
        setSnackbarState({ open, message, severity });
    };

    const handleClose = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setSnackbarState((prev) => ({ ...prev, open: false }));
    };

    return (
        <SnackbarContext.Provider value={{ setSnackbar }}>
            {children}
            <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={handleClose}>
                <Alert onClose={handleClose} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </SnackbarContext.Provider>
    );
};