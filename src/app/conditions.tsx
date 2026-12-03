import React from 'react';
import { LegalDocumentScreen } from '@/components/LegalDocumentScreen';
import { legalDocuments } from '@/data/legal-documents';

export default function TermsScreen() {
  return <LegalDocumentScreen document={legalDocuments.terms} />;
}