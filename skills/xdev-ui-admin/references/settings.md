# Settings

A `NavList` of sections next to a `FormSection` per section. Each setting is a `SettingRow` with its control on the right.

## A page of a few settings

Most settings pages hold two to six settings. Put them in a `SettingsLayout` under the `ShellTitle`: one column of at most 820px, no cards, a hairline between rows. When a setting changes something people can see, show it in `preview`: what the assistant asks first, how the email reads. The example runs off the page beside the settings and takes the place of the paragraph that explained the rule.

```tsx
<AppShell frame="sheet" title={<ShellTitle icon="chat" title={t("assistant.title")} description={t("assistant.hint")} />} nav={nav} labels={ui.appShell}>
  <SettingsLayout preview={sample} previewLabel={t("assistant.example")}>
    <FormSection layout="plain">
      <SettingRow controlId="assistant-on" label={t("assistant.on")} description={t("assistant.onHint")} control={<Switch id="assistant-on" aria-describedby="assistant-on-hint" checked={on} onChange={(e) => onToggle(e.target.checked)} />} />
    </FormSection>
  </SettingsLayout>
</AppShell>
```

- `previewLabel` starts with "Example" ("Ví dụ"): the data in it is made up. The example is `inert`.
- Nothing to show? Leave `preview` out. The column stays at the start, in line with the title; do not fill the space with a drawing.
- `frame="sheet"` belongs to the shell of the whole app, not to one page.
- Split a paragraph of rules into short lists under their own headings ("Asks you first", "Never touches").

## Longer pages

On a wide page give each section `layout="aside"`: its heading and description sit in a narrow left column and the fields in a box beside it, so a one-field section does not stretch a name input across 1100px and a one-button section does not take a full-width card. Wide tables (members, history) stay in a full-width `Card` below the aside sections.

```tsx
<FormSection layout="aside" title={t("brand.name")} description={t("brand.nameHint")} actions={<Button disabled={!dirty}>{t("common.save")}</Button>}>
  <Field label={t("brand.displayName")} value={name} onChange={onName} />
</FormSection>
```

```tsx
<NavList title={t("settings.title")} labels={ui.navList} value={section} items={SECTIONS.map((s) => ({ id: s, label: t(`settings.sections.${s}`), href: hrefFor.settings(s) }))} />
<SettingRow id="setting-theme" label={t("settings.theme")} description={t("settings.themeHint")} control={<ThemeSwitch value={theme} onChange={onTheme} labels={ui.themeSwitch} />} />
<SettingRow
  id="setting-twoFactor"
  controlId="switch-twoFactor"
  label={t("settings.twoFactor")}
  description={t("settings.twoFactorHint")}
  control={<Switch id="switch-twoFactor" aria-describedby="switch-twoFactor-hint" checked={on} onChange={(e) => onFlag(e.target.checked)} />}
/>
```

- A `Switch` or `Select` row applies at once. Only a text field, such as the workspace name, gets a Save button.
- Give the control the `controlId` and `aria-describedby="<controlId>-hint"` so the label and hint are linked.
- The route carries the section (`#/settings/security`); an unknown section falls back to the first.
- A role that may not change settings sees disabled controls and a `Banner` that says why.
