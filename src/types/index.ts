export interface DocumentRequest {
    id: number;
    request_type: 'both' | 'payslips' | 'bank_statements' | 'pan' | 'aadhaar';
    communication_channel: 'email' | 'whatsapp';
    status: string;
    request_message: string;
    created_at: string;
}

export interface DocumentSubmission {
    id: number;
    document_type: string;
    document_file: string;
    verification_status: 'verified' | 'rejected' | 'pending';
    uploaded_at: string;
}

export interface Candidate {
    id: number;
    name: string;
    email: string;
    phone: string;
    resume_file: string;
    parsed_data: any;
    extraction_status: 'completed' | 'processing' | 'failed' | 'pending';
    extraction_confidence?: number;
    company?: string;
    designation?: string;
    skills?: string[];
    created_at: string;
    document_requests?: DocumentRequest[];
    document_submissions?: DocumentSubmission[];
}
