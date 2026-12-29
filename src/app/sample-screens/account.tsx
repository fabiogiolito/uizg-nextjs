"use client";

import { useState } from "react";
import {
  AppShell, Autocomplete, Avatar, AvatarInput, Badge, Banner, Button, ButtonGroup, Card, Choice, CopyButton, DataList, Divider, Field, Input, List, ListItem, ListSection, OneTimeCodeInput, PasswordInput, PhoneInput,
  Popover, Progress, Segmented, Select, SideNav, Switch, Text, TextPair, Textarea, TimePicker, confirm, phoneValidity, toast,
} from "@/components";
import { people } from "./data";
import css from "./sample-screens.module.css";

const zones = [["lisbon", "Lisbon", "GMT+0"], ["oslo", "Oslo", "GMT+1"], ["nairobi", "Nairobi", "GMT+3"], ["tokyo", "Tokyo", "GMT+9"], ["denver", "Denver", "GMT−7"]].map(([value, label, description]) => ({ value, label, description, icon: "globe" as const }));
const alerts = [["Mentions", "When someone writes your name.", true], ["Weekly summary", "Every Monday at 9:00.", true]] as const;

export function Account() {
  const [page, setPage] = useState("Profile");
  const [dirty, setDirty] = useState(false);
  const [phone, setPhone] = useState("+447911123456");
  const [photo, setPhoto] = useState("/images/pug.jpg");
  const [look, setLook] = useState("system");
  const [twoStep, setTwoStep] = useState(false);
  const [warn, setWarn] = useState(true);
  const problem = phoneValidity(phone);
  const touch = () => setDirty(true);
  const nav = (icon: "circleUserRound" | "lock" | "bell" | "palette" | "creditCard" | "users" | "blocks" | "keyRound", label: string, badge?: string) => <ListItem icon={icon} label={label} trailing={badge && <Badge>{badge}</Badge>} selected={page === label} onClick={() => setPage(label)} />;
  const remove = async () => {
    const yes = await confirm({ title: "Delete your account?", description: "Your posts stay, under “Former member”. This cannot be undone.", confirmLabel: "Delete account", danger: true, requireText: "commonroom" });
    toast(yes ? "Not really deleted, this is a sample" : "Nothing was deleted");
  };

  return (
    <AppShell
      landmarks={false}
      nav={
        <SideNav aria-label="Commonroom" defaultWidth={228} header={<Text as="p" size="lg" weight="bold">Commonroom</Text>} footer={<Button variant="ghost" block leading={<Avatar name={people[0]} src={photo} size="sm" />}>{people[0]}</Button>} callout={<Card size="sm"><div className="stack stack--tight"><div className="row"><Text size="sm" className="grow">Storage</Text><Text size="sm" tone="muted" numeric>7.6 of 10 GB</Text></div><Progress size="sm" value={76} thresholds={[{ at: 70, color: "warning" }, { at: 90, color: "danger" }]} hideThresholdLabels label="Storage" /></div></Card>}>
          <List>
            <ListItem icon="arrowLeft" label="Back to the app" />
            <ListSection title="Account">{nav("circleUserRound", "Profile")}{nav("lock", "Security")}{nav("bell", "Notifications")}{nav("palette", "Appearance")}</ListSection>
            <ListSection title="Workspace">{nav("users", "Members", "12")}{nav("creditCard", "Billing")}{nav("blocks", "Integrations")}{nav("keyRound", "API keys")}</ListSection>
          </List>
        </SideNav>
      }
      header={
        <>
          <Text as="p" size="lg" weight="bold" className="grow">{page}</Text>
          <Text as="span" size="sm" tone="muted" role="status">{dirty ? "Unsaved changes" : "Everything is saved"}</Text>
          <ButtonGroup>
            <Button size="sm" disabled={!dirty} onClick={() => setDirty(false)}>Discard</Button>
            <Button size="sm" variant="fill" color="primary" disabled={!dirty} onClick={() => { setDirty(false); toast({ title: "Changes saved", color: "success" }); }}>Save</Button>
          </ButtonGroup>
        </>
      }
    >
      <div className="stack">
        {warn && <Banner variant="flat" color="warning" title="Your recovery email is not confirmed" description="Without it you cannot get back in if you lose your phone." actions={<Button size="sm" onClick={() => { setWarn(false); toast("Email sent"); }}>Send again</Button>} onDismiss={() => setWarn(false)} />}
        <div className={css.grid} style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))", alignItems: "start" }}>
          <div className="stack">
            <Card title="Profile" description="This is how other members see you.">
              <div className="stack" onChange={touch}>
                <div className="row"><AvatarInput name="Profile photo" value={photo} size="xl" crop onChange={(_, url) => { setPhoto(url); touch(); }} /><TextPair title="Profile photo" description="PNG or JPG, up to 5 MB." className="grow" /></div>
                <div className={css.grid} style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
                  <Field label="Full name"><Input defaultValue="Ada Lovelace" /></Field>
                  <Field label="Username"><Input defaultValue="ada" leading="@" trailing={<Badge color="success" icon="check">Free</Badge>} /></Field>
                </div>
                <Field label="Phone" error={!!problem} hint={problem ? `This number is ${problem === "too-long" ? "too long" : "too short"}.` : undefined}><PhoneInput value={phone} onChange={(v) => { setPhone(v); touch(); }} /></Field>
                <Field label="Bio"><Textarea minHeight={56} defaultValue="Head of Brewing. Runs the sensory lab and the Friday tastings." /></Field>
              </div>
            </Card>
            <Card title="Region and look">
              <div className="stack">
                <div className={css.grid} style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
                  <Field label="Time zone"><Autocomplete options={zones} defaultValue={zones[0]} openOnFocus onChange={touch} /></Field>
                  <Field label="Language"><Select defaultValue="en" onChange={touch} options={[{ value: "en", label: "English" }, { value: "pt", label: "Português" }, { value: "nb", label: "Norsk" }]} /></Field>
                </div>
                <Segmented block aria-label="Appearance" value={look} onChange={(v) => { setLook(v); touch(); }} items={[{ value: "light", label: "Light", icon: "sun" }, { value: "dark", label: "Dark", icon: "moon" }, { value: "system", label: "System", icon: "monitor" }]} />
              </div>
            </Card>
            <Card variant="surface" size="sm"><div className="row"><TextPair title="Delete account" description="Removes your profile, files and sessions." className="grow" /><Button color="danger" onClick={remove}>Delete…</Button></div></Card>
          </div>
          <div className="stack">
            <Card title="Security" trailing={<Badge variant="flat" color={twoStep ? "success" : "default"} icon={twoStep ? "shieldCheck" : "shield"}>{twoStep ? "Protected" : "Basic"}</Badge>}>
              <div className="stack">
                <Field label="New password"><PasswordInput strength defaultValue="correct-horse" onChange={touch} /></Field>
                <div className="row">
                  <TextPair title="Two-step sign-in" description="A code from your phone, every time." className="grow" />
                  {twoStep
                    ? <Button size="sm" onClick={() => setTwoStep(false)}>Turn off</Button>
                    : <Popover size="sm" label="Set up" align="end" content={(close) => <div className="stack"><TextPair title="Enter the code" description="We sent 6 digits to your phone." /><OneTimeCodeInput aria-label="Code" separator onComplete={() => { setTwoStep(true); close(); toast({ title: "Two-step sign-in is on", color: "success" }); }} /></div>} />}
                </div>
                <Divider />
                <DataList align="end" items={[{ label: "API key", icon: "keyRound", value: <span className="row" style={{ justifyContent: "flex-end" }}><Text as="span" size="sm" mono>crm_live_••••4f2a</Text><CopyButton size="sm" variant="ghost" value="crm_live_sample_4f2a" aria-label="Copy API key" /></span> }, { label: "Last sign-in", icon: "mapPin", value: "Lisbon, today" }]} />
              </div>
            </Card>
            <Card title="Notifications">
              <div className="stack">
                {alerts.map(([title, description, on]) => <div key={title} className="row"><TextPair title={title} description={description} className="grow" /><Switch aria-label={title} defaultChecked={on} onChange={touch} /></div>)}
                <div className="row"><Text className="grow">Quiet from</Text><TimePicker size="sm" aria-label="Quiet from" defaultValue="20:00" step={30} /></div>
              </div>
            </Card>
            <Card title="Who can message you">
              <div className="stack">
                <div className={css.grid} style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
                  <Choice type="radio" name="commonroom-who" title="Members" description="Anyone here" icon="users" defaultChecked onChange={touch} />
                  <Choice type="radio" name="commonroom-who" title="Contacts" description="People you know" icon="userCheck" onChange={touch} />
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
