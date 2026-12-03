import React, { useRef, useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { InfoPageLayout } from '@/components/InfoPageLayout';
import type { LegalDocument } from '@/data/legal-documents';
import { colors } from '@/theme/theme';

function openEmail(email: string) {
  Linking.openURL(`mailto:${email}`).catch(() => {
    Alert.alert('Impossible d’ouvrir votre messagerie', `Vous pouvez écrire à ${email}.`);
  });
}

function renderEmailLinks(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = emailPattern.exec(text)) !== null) {
    if (match.index > cursor) {
      parts.push(text.slice(cursor, match.index));
    }

    const email = match[0];
    parts.push(
      <Text
        key={`${email}-${match.index}`}
        style={styles.emailLink}
        onPress={() => openEmail(email)}
        accessibilityRole="link"
      >
        {email}
      </Text>
    );
    cursor = emailPattern.lastIndex;
  }

  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }

  return parts.length > 0 ? parts : [text];
}

export function LegalDocumentScreen({ document }: { document: LegalDocument }) {
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [sectionOffsets, setSectionOffsets] = useState<Record<string, number>>({});

  const scrollToSection = (sectionId: string) => {
    const offset = sectionOffsets[sectionId];
    if (offset !== undefined) {
      scrollViewRef.current?.scrollTo({ y: Math.max(offset - 12, 0), animated: true });
    }
  };

  return (
    <InfoPageLayout title={document.headerTitle} scrollViewRef={scrollViewRef}>
      <Text style={styles.title}>{document.title}</Text>
      <Text style={styles.updatedAt}>{document.updatedAt}</Text>

      <View style={styles.contentsCard}>
        <Text style={styles.contentsTitle}>Table des matières</Text>
        {document.sections.map((section, index) => (
          <TouchableOpacity
            key={section.id}
            style={styles.contentsItem}
            onPress={() => scrollToSection(section.id)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={`Aller à la section ${index + 1} : ${section.title}`}
          >
            <Text style={styles.contentsNumber}>{index + 1}</Text>
            <Text style={styles.contentsText}>{section.title}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {document.sections.map((section, sectionIndex) => (
        <View
          key={section.id}
          style={styles.section}
          onLayout={(event) => {
            const offset = event.nativeEvent.layout.y;
            setSectionOffsets((current) =>
              current[section.id] === offset ? current : { ...current, [section.id]: offset }
            );
          }}
        >
          <Text style={styles.sectionTitle}>{sectionIndex + 1}. {section.title}</Text>
          {section.blocks.map((block, blockIndex) => {
            if (block.type === 'list') {
              return (
                <View key={`${section.id}-list-${blockIndex}`} style={styles.list}>
                  {block.items.map((item, itemIndex) => (
                    <View key={`${section.id}-item-${itemIndex}`} style={styles.listItem}>
                      <Text style={styles.listMarker}>
                        {block.ordered ? `${itemIndex + 1}.` : '•'}
                      </Text>
                      <Text style={styles.listText}>{renderEmailLinks(item)}</Text>
                    </View>
                  ))}
                </View>
              );
            }

            return (
              <Text
                key={`${section.id}-paragraph-${blockIndex}`}
                style={[styles.paragraph, block.muted && styles.mutedParagraph]}
              >
                {renderEmailLinks(block.text)}
              </Text>
            );
          })}
        </View>
      ))}
    </InfoPageLayout>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 32,
    marginBottom: 8,
  },
  updatedAt: {
    color: colors.textTertiary,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 24,
  },
  contentsCard: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 8,
    padding: 16,
  },
  contentsTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  contentsItem: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 42,
    paddingVertical: 8,
  },
  contentsNumber: {
    color: colors.primaryLight,
    fontSize: 13,
    fontWeight: '700',
    marginRight: 12,
    minWidth: 22,
  },
  contentsText: {
    color: colors.textSecondary,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  section: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingBottom: 24,
    paddingTop: 24,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 25,
    marginBottom: 14,
  },
  paragraph: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 12,
  },
  mutedParagraph: {
    color: colors.textTertiary,
    fontSize: 12,
  },
  emailLink: {
    color: colors.warningLight,
    textDecorationLine: 'underline',
  },
  list: {
    marginBottom: 12,
    marginTop: 2,
  },
  listItem: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginBottom: 10,
  },
  listMarker: {
    color: colors.primaryLight,
    fontSize: 14,
    lineHeight: 22,
    marginRight: 10,
    minWidth: 20,
  },
  listText: {
    color: colors.textSecondary,
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
  },
});