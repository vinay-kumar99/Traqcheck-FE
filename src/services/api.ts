import axios from 'axios'
import type { Candidate } from '../types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
})

export const candidatesAPI = {
    // Upload resume
    uploadResume: async (file: File): Promise<Candidate> => {
        const formData = new FormData()
        formData.append('resume_file', file)

        const response = await api.post<Candidate>('/candidates/upload/', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })
        return response.data
    },

    // Get all candidates
    getCandidates: async (): Promise<Candidate[]> => {
        const response = await api.get<Candidate[]>('/candidates/')
        return response.data
    },

    // Get candidate by ID
    getCandidate: async (id: string | number): Promise<Candidate> => {
        const response = await api.get<Candidate>(`/candidates/${id}/`)
        return response.data
    },

    // Request documents
    requestDocuments: async (id: string | number, requestType: string = 'both', communicationChannel: string = 'email'): Promise<any> => {
        const response = await api.post(`/candidates/${id}/request-documents/`, {
            request_type: requestType,
            communication_channel: communicationChannel,
        },
        {headers: { "Content-Type": "application/json" }}
    )
        return response.data
    },

    // Submit documents
    submitDocument: async (id: string | number, documentType: string, file: File): Promise<any> => {
        const formData = new FormData()
        formData.append('document_type', documentType)
        formData.append('document_file', file)

        const response = await api.post(`/candidates/${id}/submit-documents/`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        })
        return response.data
    },
}

export default api
