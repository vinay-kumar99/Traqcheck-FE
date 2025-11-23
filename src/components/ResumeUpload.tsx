import React, { useState, useCallback } from 'react'
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Typography,
    LinearProgress,
    Alert,
} from '@mui/material'
import { useDropzone } from 'react-dropzone'
import { candidatesAPI } from '../services/api'

interface ResumeUploadProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const ResumeUpload: React.FC<ResumeUploadProps> = ({ open, onClose, onSuccess }) => {
    const [uploading, setUploading] = useState<boolean>(false)
    const [progress, setProgress] = useState<number>(0)
    const [error, setError] = useState<string | null>(null)

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        if (acceptedFiles.length === 0) return

        const file = acceptedFiles[0]

        // Validate file type
        const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
        if (!validTypes.includes(file.type)) {
            setError('Please upload a PDF or DOCX file')
            return
        }

        // Validate file size (10MB)
        if (file.size > 10 * 1024 * 1024) {
            setError('File size must be less than 10MB')
            return
        }

        try {
            setUploading(true)
            setProgress(0)
            setError(null)

            // Simulate progress
            const progressInterval = setInterval(() => {
                setProgress((prev) => {
                    if (prev >= 90) {
                        clearInterval(progressInterval)
                        return 90
                    }
                    return prev + 10
                })
            }, 200)

            await candidatesAPI.uploadResume(file)

            clearInterval(progressInterval)
            setProgress(100)

            setTimeout(() => {
                onSuccess()
            }, 500)
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to upload resume. Please try again.')
            setProgress(0)
        } finally {
            setUploading(false)
        }
    }, [onSuccess])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
        },
        maxFiles: 1,
        disabled: uploading,
    })

    const handleClose = () => {
        if (!uploading) {
            setError(null)
            setProgress(0)
            onClose()
        }
    }

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>Upload Resume</DialogTitle>
            <DialogContent>
                <Box
                    {...getRootProps()}
                    sx={{
                        border: '2px dashed',
                        borderColor: isDragActive ? 'primary.main' : 'grey.300',
                        borderRadius: 2,
                        p: 4,
                        textAlign: 'center',
                        cursor: uploading ? 'not-allowed' : 'pointer',
                        bgcolor: isDragActive ? 'action.hover' : 'background.paper',
                        transition: 'all 0.2s',
                    }}
                >
                    <input {...getInputProps()} />
                    <Typography variant="body1" gutterBottom>
                        {isDragActive
                            ? 'Drop the resume here...'
                            : 'Drag and drop a resume file here, or click to select'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={1}>
                        Supported formats: PDF, DOCX (Max 10MB)
                    </Typography>
                </Box>

                {uploading && (
                    <Box sx={{ mt: 2 }}>
                        <LinearProgress variant="determinate" value={progress} />
                        <Typography variant="body2" color="text.secondary" mt={1} align="center">
                            Uploading... {progress}%
                        </Typography>
                    </Box>
                )}

                {error && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        {error}
                    </Alert>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} disabled={uploading}>
                    Cancel
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default ResumeUpload
