import React from 'react';
import { LegalDocumentScreen } from '@/components/LegalDocumentScreen';
import { legalDocuments } from '@/data/legal-documents';

export default function LegalNoticesScreen() {
  return <LegalDocumentScreen document={legalDocuments.legalNotices} />;
}