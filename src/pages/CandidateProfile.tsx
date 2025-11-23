import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
    Box,
    Paper,
    Typography,
    Grid,
    Chip,
    Button,
    CircularProgress,
    Alert,
    Divider,
    Card,
    CardContent,
    LinearProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
} from '@mui/material'
import {
    ArrowBack as ArrowBackIcon,
    RequestQuote as RequestQuoteIcon,
    Upload as UploadIcon,
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
} from '@mui/icons-material'
import { candidatesAPI } from '../services/api'
import {type Candidate } from '../types'

const CandidateProfile: React.FC = () => {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [candidate, setCandidate] = useState<Candidate | null>(null)
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string | null>(null)
    const [requestDialogOpen, setRequestDialogOpen] = useState<boolean>(false)
    const [uploadDialogOpen, setUploadDialogOpen] = useState<boolean>(false)
    const [requesting, setRequesting] = useState<boolean>(false)
    const [uploading, setUploading] = useState<boolean>(false)
    const [requestType, setRequestType] = useState<string>('both')
    const [documentType, setDocumentType] = useState<string>('pan')
    const [selectedFile, setSelectedFile] = useState<File | null>(null)

    useEffect(() => {
        if (id) {
            fetchCandidate()
            // Poll for updates if status is processing
            const interval = setInterval(() => {
                if (candidate?.extraction_status === 'processing') {
                    fetchCandidate()
                }
            }, 3000)
            return () => clearInterval(interval)
        }
    }, [id, candidate?.extraction_status])

    const fetchCandidate = async () => {
        if (!id) return;
        try {
            setLoading(true)
            const data = await candidatesAPI.getCandidate(id)
            setCandidate(data)
            setError(null)
        } catch (err) {
            setError('Failed to load candidate details. Please try again.')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleRequestDocuments = async () => {
        if (!id) return;
        try {
            setRequesting(true)
            await candidatesAPI.requestDocuments(id, requestType, 'email')
            setRequestDialogOpen(false)
            fetchCandidate()
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to request documents.')
        } finally {
            setRequesting(false)
        }
    }

    const handleSubmitDocument = async () => {
        if (!selectedFile || !id) {
            setError('Please select a file')
            return
        }

        try {
            setUploading(true)
            await candidatesAPI.submitDocument(id, documentType, selectedFile)
            setUploadDialogOpen(false)
            setSelectedFile(null)
            fetchCandidate()
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to upload document.')
        } finally {
            setUploading(false)
        }
    }

    const getStatusColor = (status: string): "success" | "warning" | "error" | "default" | "primary" | "secondary" | "info" => {
        switch (status) {
            case 'completed':
            case 'verified':
                return 'success'
            case 'processing':
            case 'pending':
                return 'warning'
            case 'failed':
            case 'rejected':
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

    if (error && !candidate) {
        return (
            <Box>
                <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/')} sx={{ mb: 2 }}>
                    Back to Dashboard
                </Button>
                <Alert severity="error">{error}</Alert>
            </Box>
        )
    }

    if (!candidate) {
        return null
    }

    return (
        <Box>
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/')} sx={{ mb: 2 }}>
                Back to Dashboard
            </Button>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            <Paper sx={{ p: 3, mb: 3 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h4" component="h1">
                        {candidate.name || 'Unknown Candidate'}
                    </Typography>
                    <Chip
                        label={candidate.extraction_status}
                        color={getStatusColor(candidate.extraction_status)}
                    />
                </Box>

                {candidate.extraction_status === 'processing' && (
                    <Box sx={{ mb: 2 }}>
                        <LinearProgress />
                        <Typography variant="body2" color="text.secondary" mt={1}>
                            Processing resume...
                        </Typography>
                    </Box>
                )}

                <Divider sx={{ my: 2 }} />

                <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                            Email
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                            {candidate.email || 'N/A'}
                        </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                            Phone
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                            {candidate.phone || 'N/A'}
                        </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                            Company
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                            {candidate.company || 'N/A'}
                        </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                            Designation
                        </Typography>
                        <Typography variant="body1" gutterBottom>
                            {candidate.designation || 'N/A'}
                        </Typography>
                    </Grid>
                    {candidate.extraction_confidence !== undefined && (
                        <Grid item xs={12}>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                Extraction Confidence
                            </Typography>
                            <Box display="flex" alignItems="center" gap={2}>
                                <LinearProgress
                                    variant="determinate"
                                    value={candidate.extraction_confidence * 100}
                                    sx={{ flexGrow: 1 }}
                                />
                                <Typography variant="body2">
                                    {(candidate.extraction_confidence * 100).toFixed(1)}%
                                </Typography>
                            </Box>
                        </Grid>
                    )}
                    {candidate.skills && candidate.skills.length > 0 && (
                        <Grid item xs={12}>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                Skills
                            </Typography>
                            <Box display="flex" flexWrap="wrap" gap={1}>
                                {candidate.skills.map((skill, index) => (
                                    <Chip key={index} label={skill} size="small" />
                                ))}
                            </Box>
                        </Grid>
                    )}
                </Grid>
            </Paper>

            <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                <Typography variant="h6">Document Requests</Typography>
                                <Button
                                    variant="contained"
                                    size="small"
                                    startIcon={<RequestQuoteIcon />}
                                    onClick={() => setRequestDialogOpen(true)}
                                    disabled={candidate.extraction_status !== 'completed'}
                                >
                                    Request Documents
                                </Button>
                            </Box>
                            {candidate.document_requests && candidate.document_requests.length > 0 ? (
                                <Box>
                                    {candidate.document_requests.map((request) => (
                                        <Paper key={request.id} sx={{ p: 2, mb: 2 }}>
                                            <Box display="flex" justifyContent="space-between" mb={1}>
                                                <Chip
                                                    label={request.request_type}
                                                    size="small"
                                                    color={getStatusColor(request.status)}
                                                />
                                                <Chip
                                                    label={request.status}
                                                    size="small"
                                                    color={getStatusColor(request.status)}
                                                />
                                            </Box>
                                            <Typography variant="body2" color="text.secondary">
                                                {request.request_message}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                                                {new Date(request.created_at).toLocaleString()}
                                            </Typography>
                                        </Paper>
                                    ))}
                                </Box>
                            ) : (
                                <Typography variant="body2" color="text.secondary">
                                    No document requests yet.
                                </Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                <Typography variant="h6">Submitted Documents</Typography>
                                <Button
                                    variant="contained"
                                    size="small"
                                    startIcon={<UploadIcon />}
                                    onClick={() => setUploadDialogOpen(true)}
                                >
                                    Upload Document
                                </Button>
                            </Box>
                            {candidate.document_submissions && candidate.document_submissions.length > 0 ? (
                                <Box>
                                    {candidate.document_submissions.map((submission) => (
                                        <Paper key={submission.id} sx={{ p: 2, mb: 2 }}>
                                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                                <Typography variant="body1" fontWeight="medium">
                                                    {submission.document_type.toUpperCase()}
                                                </Typography>
                                                <Chip
                                                    icon={
                                                        submission.verification_status === 'verified' ? (
                                                            <CheckCircleIcon />
                                                        ) : submission.verification_status === 'rejected' ? (
                                                            <CancelIcon />
                                                        ) : undefined
                                                    }
                                                    label={submission.verification_status}
                                                    size="small"
                                                    color={getStatusColor(submission.verification_status)}
                                                />
                                            </Box>
                                            {submission.document_file && (
                                                <Box mt={1}>
                                                    <img
                                                        src={submission.document_file}
                                                        alt={submission.document_type}
                                                        style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '4px' }}
                                                    />
                                                </Box>
                                            )}
                                            <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                                                Uploaded: {new Date(submission.uploaded_at).toLocaleString()}
                                            </Typography>
                                        </Paper>
                                    ))}
                                </Box>
                            ) : (
                                <Typography variant="body2" color="text.secondary">
                                    No documents submitted yet.
                                </Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Request Documents Dialog */}
            <Dialog open={requestDialogOpen} onClose={() => setRequestDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Request Documents</DialogTitle>
                <DialogContent>
                    <TextField
                        select
                        label="Document Type"
                        value={requestType}
                        onChange={(e) => setRequestType(e.target.value)}
                        fullWidth
                        sx={{ mt: 2 }}
                    >
                        <MenuItem value="pan">PAN Card</MenuItem>
                        <MenuItem value="aadhaar">Aadhaar Card</MenuItem>
                        <MenuItem value="both">Both</MenuItem>
                    </TextField>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setRequestDialogOpen(false)} disabled={requesting}>
                        Cancel
                    </Button>
                    <Button onClick={handleRequestDocuments} variant="contained" disabled={requesting}>
                        {requesting ? 'Requesting...' : 'Send Request'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Upload Document Dialog */}
            <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Upload Document</DialogTitle>
                <DialogContent>
                    <TextField
                        select
                        label="Document Type"
                        value={documentType}
                        onChange={(e) => setDocumentType(e.target.value)}
                        fullWidth
                        sx={{ mt: 2 }}
                    >
                        <MenuItem value="pan">PAN Card</MenuItem>
                        <MenuItem value="aadhaar">Aadhaar Card</MenuItem>
                    </TextField>
                    <Button
                        variant="outlined"
                        component="label"
                        fullWidth
                        sx={{ mt: 2 }}
                        startIcon={<UploadIcon />}
                    >
                        {selectedFile ? selectedFile.name : 'Select File'}
                        <input
                            type="file"
                            hidden
                            accept="image/*,.pdf"
                            onChange={(e) => {
                                if (e.target.files && e.target.files.length > 0) {
                                    setSelectedFile(e.target.files[0])
                                }
                            }}
                        />
                    </Button>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setUploadDialogOpen(false)} disabled={uploading}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmitDocument} variant="contained" disabled={uploading || !selectedFile}>
                        {uploading ? 'Uploading...' : 'Upload'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}

export default CandidateProfile
