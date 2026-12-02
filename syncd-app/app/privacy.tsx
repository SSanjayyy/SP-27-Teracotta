import { StyleSheet, Text, View } from 'react-native';

import { PetCard, PetHeader, PetScreen } from '@/components/PetUI';
import { colors, spacing } from '@/constants/theme';

// Privacy policy, readable before sign-up (Spotify requires that) and from Settings.
// Based on docs/legal/PRIVACY_POLICY.md, trimmed to what the app actually does today.

const UPDATED = 'December 2, 2026';

const SECTIONS: { title: string; lines: string[] }[] = [
  {
    title: 'The short version',
    lines: [
      'We collect only what the journal needs to work.',
      'We do not sell your data, show ads, or use your data to train or run AI.',
      'Data that comes from Spotify is kept for 56 days at most.',
      'Disconnecting Spotify deletes everything that came from Spotify. Deleting your account deletes everything.',
      'SYNCD is for people 13 and older.',
    ],
  },
  {
    title: 'What we collect and why',
    lines: [
      'Email and password: to create your account and sign you in. Supabase handles login and never stores your password in readable form.',
      'Recently played songs (name, artist, album art): from Spotify, with your permission, so you can pick a song of the day.',
      'Top artists and their genres: from Spotify, with your permission, for your pet and your week.',
      'Spotify login tokens: kept only on our server, encrypted, in a table the app itself cannot read.',
      'Your check-ins: song of the day, mood, and an optional note of up to 140 characters.',
      "Your pet's name and keepsakes.",
      'Reminder settings (on or off, time, quiet hours), if you turn reminders on. Reminders are scheduled on your phone.',
    ],
  },
  {
    title: 'What we do not do',
    lines: [
      'We do not track how much or how long you listen. Your pet only changes when you check in.',
      'We do not ask Spotify for your playlists, saved library, or playback.',
      'We do not collect your location, contacts, or photos, and we use no ad or tracking tools.',
    ],
  },
  {
    title: 'Who we share it with',
    lines: [
      'Supabase stores your account and journal. Spotify receives your login request when you connect.',
      'Your data is shown only to you. There are no public profiles, friend lists, or rankings.',
      'We may disclose data if the law requires it.',
    ],
  },
  {
    title: 'Your choices',
    lines: [
      'Settings, Disconnect: deletes your Spotify tokens and all data that came from Spotify right away. You can also remove SYNCD at spotify.com/account/apps.',
      'Settings, Delete account: deletes your account and everything linked to it.',
      'Settings, Reminders: turn them on or off, change the time, or set quiet hours.',
    ],
  },
  {
    title: 'Spotify',
    lines: [
      'SYNCD is an independent student project. It is not affiliated with, sponsored by, or endorsed by Spotify. Spotify is a trademark of Spotify AB.',
    ],
  },
  {
    title: 'Contact',
    lines: [
      'SYNCD is a CS 4850 Senior Project (SP-27) at Kennesaw State University, not a commercial product. For questions or deletion requests, reach the team through the course instructor or our GitHub repository, SSanjayyy/SP-27-Teracotta. Please do not post personal details in a public issue.',
    ],
  },
];

export default function PrivacyScreen() {
  return (
    <PetScreen>
      <PetHeader title="Privacy policy" subtitle={`Last updated ${UPDATED}`} />
      {SECTIONS.map((section) => (
        <PetCard key={section.title} style={styles.card}>
          <Text style={styles.title} accessibilityRole="header">
            {section.title}
          </Text>
          {section.lines.map((line) => (
            <View key={line} style={styles.row}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.line}>{line}</Text>
            </View>
          ))}
        </PetCard>
      ))}
    </PetScreen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  row: { flexDirection: 'row', gap: spacing.sm },
  bullet: { color: colors.electricGlow, fontSize: 15, lineHeight: 22 },
  line: { flex: 1, color: colors.textMuted, fontSize: 15, lineHeight: 22 },
});
