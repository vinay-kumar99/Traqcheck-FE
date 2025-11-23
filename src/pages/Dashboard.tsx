import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    Chip,
    CircularProgress,
    Alert,
    Button,
} from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import ResumeUpload from '../components/ResumeUpload'
import { candidatesAPI } from '../services/api'
import type { Candidate } from '../types'

const Dashboard: React.FC = () => {
    const [candidates, setCandidates] = useState<Candidate[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string | null>(null)
    const [uploadDialogOpen, setUploadDialogOpen] = useState<boolean>(false)
    const navigate = useNavigate()

    useEffect(() => {
        fetchCandidates()
    }, [])

    const fetchCandidates = async () => {
        try {
            setLoading(true)
            const data = await candidatesAPI.getCandidates()
            setCandidates(data)
            setError(null)
        } catch (err) {
            setError('Failed to load candidates. Please try again.')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleUploadSuccess = () => {
        setUploadDialogOpen(false)
        fetchCandidates()
    }

    const getStatusColor = (status: string): "success" | "info" | "error" | "default" | "primary" | "secondary" | "warning" => {
        switch (status) {
            case 'completed':
                return 'success'
            case 'processing':
                return 'info'
            case 'failed':
                return 'error'
            default:
                return 'default'
        }
    }

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        )
    }

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4" component="h1">
                    Candidates
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setUploadDialogOpen(true)}
                >
                    Upload Resume
                </Button>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Name</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Phone</TableCell>
                            <TableCell>Company</TableCell>
                            <TableCell>Designation</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {candidates.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} align="center">
                                    <Typography variant="body2" color="text.secondary" py={3}>
                                        No candidates found. Upload a resume to get started.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            candidates.map((candidate) => (
                                <TableRow
                                    key={candidate.id}
                                    hover
                                    sx={{ cursor: 'pointer' }}
                                    onClick={() => navigate(`/candidates/${candidate.id}`)}
                                >
                                    <TableCell>{candidate.name || 'N/A'}</TableCell>
                                    <TableCell>{candidate.email || 'N/A'}</TableCell>
                                    <TableCell>{candidate.phone || 'N/A'}</TableCell>
                                    <TableCell>{candidate.company || 'N/A'}</TableCell>
                                    <TableCell>{candidate.designation || 'N/A'}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={candidate.extraction_status}
                                            color={getStatusColor(candidate.extraction_status)}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            size="small"
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                navigate(`/candidates/${candidate.id}`)
                                            }}
                                        >
                                            View
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <ResumeUpload
                open={uploadDialogOpen}
                onClose={() => setUploadDialogOpen(false)}
                onSuccess={handleUploadSuccess}
            />
        </Box>
    )
}

export default Dashboard
