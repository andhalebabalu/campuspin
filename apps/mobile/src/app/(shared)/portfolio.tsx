import {
  PORTFOLIO_LIMITS,
  portfolioSlugSchema,
  savePortfolioSchema,
  type MyPortfolio,
  type SavePortfolioInput,
} from '@platform/contracts';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, Share, StyleSheet, Switch, View } from 'react-native';
import { FormAlert } from '@/components/form-alert';
import {
  AppText,
  Button,
  Card,
  ErrorState,
  Icon,
  LoadingView,
  Screen,
  TextField,
  useToast,
  type IconName,
} from '@/components/ui';
import { errorMessage, serverFieldErrors } from '@/lib/errors';
import { SITE_URL } from '@/lib/env';
import { portfolioService } from '@/services/portfolio.service';
import { colors, heroGradient, radius, space } from '@/theme/tokens';

/** Every field a string while editing; the contract turns '' into "not given" on save. */
type Item = Record<string, string>;
interface Form {
  slug: string;
  published: boolean;
  headline: string;
  about: string;
  location: string;
  contactEmail: string;
  contactPhone: string;
  skills: string[];
  links: Item[];
  projects: Item[];
  experience: Item[];
  education: Item[];
  achievements: Item[];
}
type ListKey = 'projects' | 'experience' | 'education' | 'achievements' | 'links';

interface FieldSpec {
  key: string;
  label: string;
  max: number;
  multiline?: boolean;
  placeholder?: string;
  url?: boolean;
}

const LISTS: { key: ListKey; title: string; icon: IconName; add: string; hint?: string; fields: FieldSpec[] }[] = [
  {
    key: 'projects',
    title: 'Projects',
    icon: 'layers-outline',
    add: 'Add a project',
    hint: 'College projects, apps, designs, research.',
    fields: [
      { key: 'title', label: 'Project name', max: 120 },
      { key: 'summary', label: 'What it does and your part', max: 800, multiline: true },
      { key: 'url', label: 'Link (optional)', max: 300, url: true, placeholder: 'https://' },
      { key: 'tools', label: 'Tools used (comma separated)', max: 400, placeholder: 'e.g. Python, Figma' },
    ],
  },
  {
    key: 'experience',
    title: 'Experience',
    icon: 'briefcase-outline',
    add: 'Add experience',
    hint: 'Internships, part-time work, volunteering, clubs.',
    fields: [
      { key: 'role', label: 'Role', max: 100 },
      { key: 'organisation', label: 'Organisation', max: 120 },
      { key: 'period', label: 'When (optional)', max: 60, placeholder: 'e.g. May – Jul 2026' },
      { key: 'summary', label: 'What you did (optional)', max: 800, multiline: true },
    ],
  },
  {
    key: 'education',
    title: 'Education',
    icon: 'school-outline',
    add: 'Add education',
    fields: [
      { key: 'institution', label: 'College or school', max: 150 },
      { key: 'qualification', label: 'Course (optional)', max: 120, placeholder: 'e.g. B.Sc. Computer Science' },
      { key: 'period', label: 'Years (optional)', max: 60, placeholder: 'e.g. 2023 – 2026' },
      { key: 'score', label: 'Score (optional)', max: 40, placeholder: 'e.g. 8.4 CGPA or 86%' },
    ],
  },
  {
    key: 'achievements',
    title: 'Achievements & certificates',
    icon: 'ribbon-outline',
    add: 'Add an achievement',
    fields: [
      { key: 'title', label: 'Title', max: 150 },
      { key: 'detail', label: 'Detail (optional)', max: 200, placeholder: 'e.g. 2026 · Coursera' },
    ],
  },
  {
    key: 'links',
    title: 'Links',
    icon: 'link-outline',
    add: 'Add a link',
    hint: 'GitHub, LinkedIn, Behance, a personal site.',
    fields: [
      { key: 'label', label: 'Name', max: 40, placeholder: 'e.g. LinkedIn' },
      { key: 'url', label: 'Link', max: 300, url: true, placeholder: 'https://' },
    ],
  },
];

const str = (value: string | null | undefined) => value ?? '';
const strings = (item: object): Item =>
  Object.fromEntries(Object.entries(item).map(([k, v]) => [k, Array.isArray(v) ? v.join(', ') : str(v as string | null)]));

function toForm(p: MyPortfolio): Form {
  return {
    slug: p.slug,
    published: p.published,
    headline: str(p.headline),
    about: str(p.about),
    location: str(p.location),
    contactEmail: str(p.contactEmail),
    contactPhone: str(p.contactPhone),
    skills: p.skills,
    links: p.links.map(strings),
    projects: p.projects.map(strings),
    experience: p.experience.map(strings),
    education: p.education.map(strings),
    achievements: p.achievements.map(strings),
  };
}

function toRequest(form: Form): SavePortfolioInput {
  return {
    ...form,
    projects: form.projects.map((project) => ({
      ...project,
      tools: str(project.tools)
        .split(',')
        .map((tool) => tool.trim())
        .filter(Boolean),
    })),
  } as SavePortfolioInput;
}

const host = SITE_URL.replace(/^https?:\/\//, '');

export default function PortfolioScreen() {
  const query = useQuery({
    queryKey: ['portfolio'],
    queryFn: ({ signal }) => portfolioService.mine(signal).then((r) => r.data),
  });
  return (
    <>
      <Stack.Screen options={{ title: 'My portfolio' }} />
      {query.isPending ? (
        <LoadingView />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <Editor initial={query.data} />
      )}
    </>
  );
}

function Editor({ initial }: { initial: MyPortfolio }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState<Form>(() => toForm(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [skill, setSkill] = useState('');
  const [slugCheck, setSlugCheck] = useState<{ slug: string; available: boolean } | null>(null);

  const update = (patch: Partial<Form>) => setForm((current) => ({ ...current, ...patch }));
  const live = saved.saved && saved.published;
  const url = `${SITE_URL}/p/${saved.slug}`;

  // Is the link free? Asked a moment after typing stops (not for the saved link).
  const parsedSlug = portfolioSlugSchema.safeParse(form.slug);
  const wanted = parsedSlug.success && parsedSlug.data !== saved.slug ? parsedSlug.data : null;
  useEffect(() => {
    if (!wanted) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      portfolioService
        .checkSlug(wanted, controller.signal)
        .then((result) => setSlugCheck({ slug: wanted, available: result.data.available }))
        .catch(() => undefined);
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [wanted]);
  const taken = wanted !== null && slugCheck?.slug === wanted && !slugCheck.available;
  const free = wanted !== null && slugCheck?.slug === wanted && slugCheck.available;

  async function save(published = form.published) {
    const next = { ...form, published };
    setProblem(null);
    const parsed = savePortfolioSchema.safeParse(toRequest(next));
    if (!parsed.success) {
      const fields: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join('.');
        if (!(key in fields)) fields[key] = issue.message;
      }
      setErrors(fields);
      setProblem('Some fields need a look. They are marked in red.');
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const result = await portfolioService.save(toRequest(next));
      setSaved(result.data);
      setForm(toForm(result.data));
      queryClient.setQueryData(['portfolio'], result.data);
      toast(result.data.published ? 'Saved. Your portfolio is live.' : 'Saved. Only you can see it.');
    } catch (caught) {
      const fields = serverFieldErrors(caught);
      setErrors(fields);
      setProblem(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  }

  function addSkill() {
    const parts = skill.split(',').map((part) => part.trim().slice(0, 40)).filter(Boolean);
    const next = [...form.skills];
    for (const part of parts) if (!next.some((s) => s.toLowerCase() === part.toLowerCase())) next.push(part);
    update({ skills: next.slice(0, PORTFOLIO_LIMITS.skills) });
    setSkill('');
  }

  function setItem(key: ListKey, index: number, field: string, value: string) {
    setForm((current) => {
      const list = [...current[key]];
      list[index] = { ...list[index], [field]: value };
      return { ...current, [key]: list };
    });
  }

  return (
    <Screen keyboard footer={<Button title="Save" size="lg" loading={busy} disabled={taken} onPress={() => void save()} />}>
      <View style={styles.form}>
        <LinearGradient colors={heroGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <View style={styles.heroTop}>
            <AppText variant="caption" color="rgba(255,255,255,0.75)">
              YOUR PORTFOLIO
            </AppText>
            <View style={[styles.status, live && styles.statusLive]}>
              <AppText variant="caption" color={colors.surface}>
                {live ? '● Live' : 'Private'}
              </AppText>
            </View>
          </View>
          <AppText variant="title" color={colors.surface}>
            A CV you can share as a link
          </AppText>
          <AppText variant="small" color="rgba(255,255,255,0.85)">
            Add projects, skills and education, publish, then send the link with a job application. It also saves as a PDF.
          </AppText>
          {live ? (
            <View style={styles.heroActions}>
              <Button
                title="Share link"
                variant="light"
                size="sm"
                icon="share-social-outline"
                onPress={() => void Share.share({ message: `My portfolio: ${url}`, url })}
              />
              <Button title="Open" variant="light" size="sm" icon="open-outline" onPress={() => void Linking.openURL(url)} />
            </View>
          ) : null}
        </LinearGradient>

        {problem ? <FormAlert message={problem} /> : null}

        <Card>
          <View style={styles.cardBody}>
            <TextField
              label="Your link"
              icon="link-outline"
              autoCapitalize="none"
              autoCorrect={false}
              value={form.slug}
              maxLength={40}
              onChangeText={(value) => update({ slug: value.toLowerCase().replace(/\s+/g, '-') })}
              error={errors.slug ?? (taken ? 'Someone already uses this link. Try another.' : undefined)}
              hint={free ? 'This link is free.' : `${host}/p/${form.slug || '…'}`}
            />
            <View style={styles.publishRow}>
              <View style={styles.flex}>
                <AppText variant="bodyStrong">Public</AppText>
                <AppText variant="small">Anyone with the link can see it.</AppText>
              </View>
              <Switch
                value={form.published}
                onValueChange={(published) => update({ published })}
                trackColor={{ true: colors.accent, false: colors.line }}
                thumbColor={colors.surface}
                accessibilityLabel="Public"
              />
            </View>
          </View>
        </Card>

        <Section title="About you" icon="person-outline" hint="Your name and photo come from your profile.">
          <TextField
            label="Headline"
            placeholder="e.g. Final-year B.Com student · Accounts"
            value={form.headline}
            maxLength={120}
            onChangeText={(headline) => update({ headline })}
            error={errors.headline}
          />
          <TextField
            label="About"
            multiline
            style={styles.multiline}
            value={form.about}
            maxLength={2000}
            onChangeText={(about) => update({ about })}
            error={errors.about}
          />
          <TextField label="Location (optional)" value={form.location} maxLength={80} onChangeText={(location) => update({ location })} error={errors.location} />
        </Section>

        <Section title="Contact" icon="mail-outline" hint="Optional. Shown on your public page.">
          <TextField
            label="Email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={form.contactEmail}
            maxLength={254}
            onChangeText={(contactEmail) => update({ contactEmail })}
            error={errors.contactEmail}
          />
          <TextField label="Phone" keyboardType="phone-pad" value={form.contactPhone} maxLength={20} onChangeText={(contactPhone) => update({ contactPhone })} error={errors.contactPhone} />
        </Section>

        <Section title="Skills" icon="sparkles-outline">
          <View style={styles.skillRow}>
            <View style={styles.flex}>
              <TextField placeholder="e.g. React, Excel" value={skill} maxLength={200} onChangeText={setSkill} onSubmitEditing={addSkill} returnKeyType="done" />
            </View>
            <Button title="Add" variant="outline" size="sm" disabled={!skill.trim()} onPress={addSkill} />
          </View>
          <View style={styles.chips}>
            {form.skills.map((item) => (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item}`}
                onPress={() => update({ skills: form.skills.filter((s) => s !== item) })}
                style={styles.skill}
              >
                <AppText variant="smallStrong" color={colors.action}>
                  {item}
                </AppText>
                <Icon name="close" size={13} color={colors.action} />
              </Pressable>
            ))}
          </View>
          {errors.skills ? (
            <AppText variant="small" color={colors.danger}>
              {errors.skills}
            </AppText>
          ) : null}
        </Section>

        {LISTS.map((list) => (
          <Section key={list.key} title={list.title} icon={list.icon} hint={list.hint}>
            {form[list.key].map((item, index) => (
              <View key={index} style={styles.entry}>
                <View style={styles.entryHead}>
                  <AppText variant="caption">#{index + 1}</AppText>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Remove"
                    hitSlop={8}
                    onPress={() => update({ [list.key]: form[list.key].filter((_, i) => i !== index) } as Partial<Form>)}
                  >
                    <Icon name="trash-outline" size={18} color={colors.danger} />
                  </Pressable>
                </View>
                {list.fields.map((field) => (
                  <TextField
                    key={field.key}
                    label={field.label}
                    placeholder={field.placeholder}
                    value={item[field.key] ?? ''}
                    maxLength={field.max}
                    multiline={field.multiline}
                    style={field.multiline ? styles.multiline : undefined}
                    autoCapitalize={field.url ? 'none' : undefined}
                    keyboardType={field.url ? 'url' : undefined}
                    onChangeText={(value) => setItem(list.key, index, field.key, value)}
                    error={errors[`${list.key}.${index}.${field.key}`]}
                  />
                ))}
              </View>
            ))}
            {form[list.key].length < PORTFOLIO_LIMITS[list.key] ? (
              <Button
                title={list.add}
                variant="outline"
                size="sm"
                icon="add"
                onPress={() =>
                  update({
                    [list.key]: [...form[list.key], Object.fromEntries(list.fields.map((f) => [f.key, '']))],
                  } as Partial<Form>)
                }
              />
            ) : null}
          </Section>
        ))}
      </View>
    </Screen>
  );
}

function Section({ title, icon, hint, children }: { title: string; icon: IconName; hint?: string; children: React.ReactNode }) {
  return (
    <Card>
      <View style={styles.cardBody}>
        <View style={styles.sectionHead}>
          <View style={styles.sectionIcon}>
            <Icon name={icon} size={18} color={colors.action} />
          </View>
          <View style={styles.flex}>
            <AppText variant="subheading">{title}</AppText>
            {hint ? <AppText variant="small">{hint}</AppText> : null}
          </View>
        </View>
        {children}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.lg },
  flex: { flex: 1 },
  hero: { borderRadius: radius.xl, padding: space.lg, gap: space.sm },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroActions: { flexDirection: 'row', gap: space.sm, marginTop: space.xs },
  status: { paddingHorizontal: space.sm, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.18)' },
  statusLive: { backgroundColor: 'rgba(44,150,60,0.85)' },
  cardBody: { gap: space.md },
  publishRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  sectionIcon: { width: 34, height: 34, borderRadius: radius.sm, backgroundColor: colors.actionSoft, alignItems: 'center', justifyContent: 'center' },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  skillRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  skill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: space.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.actionSoft,
  },
  entry: { gap: space.sm, padding: space.md, borderRadius: radius.md, backgroundColor: colors.subtle },
  entryHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
