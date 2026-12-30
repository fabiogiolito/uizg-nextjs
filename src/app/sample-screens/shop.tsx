"use client";

import { useRef, useState } from "react";
import {
  Avatar, Badge, Blockquote, Button, Card, Choice, Collapsible, CollapsibleGroup, ConfirmDialog, DatePicker, Divider, EmptyState, Feedback, Field, Frame, Input, Navbar, NavbarLink, NumberInput, PlanCard, PlanCards, Popover, QuantityStepper, Rating, Segmented, Steps, Text,
  TextPair, Tour, toast, type TourStep,
} from "@/components";
import { at, people, shortDate } from "./data";
import css from "./sample-screens.module.css";

const plans = [
  { id: "taster", name: "Taster", description: "For one cup a day", price: 14, features: ["1 bag, 250 g", "A new origin each time", { label: "Free delivery", included: false }, { label: "Tasting invites", included: false }] },
  { id: "daily", name: "Daily", description: "For two at home", price: 26, features: ["2 bags, 500 g", "Pick your origins", "Free delivery", { label: "Tasting invites", included: false }] },
  { id: "office", name: "Office", description: "For a team of ten", price: 88, features: ["8 bags, 2 kg", "Pick your origins", "Free delivery", "Tasting invites for all"] },
];
const roasts = [{ id: "light", title: "Light", description: "Floral, bright", icon: "sun" }, { id: "medium", title: "Medium", description: "Sweet, round", icon: "cloudSun" }, { id: "dark", title: "Dark", description: "Deep, smoky", icon: "moon" }] as const;

const products = [
  { id: "jam", name: "Strawberry jam", description: "Whole berries, half the sugar", price: 9, tag: "In season", src: "/images/strawberries.jpg", alt: "Rows of ripe strawberries" },
  { id: "honey", name: "Valley honey", description: "Raw, from one hillside", price: 12, tag: "New", src: "/images/valley.jpg", alt: "A green valley" },
  { id: "salt", name: "Fjord sea salt", description: "Flakes, dried by the wind", price: 7, tag: "Vegan", src: "/images/fjord.jpg", alt: "A fjord between steep hills" },
];

export function Shop() {
  const [plan, setPlan] = useState("daily");
  const [roast, setRoast] = useState("light");
  const [every, setEvery] = useState("2");
  const [boxes, setBoxes] = useState(1);
  const [first, setFirst] = useState(() => at(3));
  const [hasBox, setHasBox] = useState(true);
  const [extras, setExtras] = useState<Record<string, number>>({});
  const [emptying, setEmptying] = useState(false);
  const [tour, setTour] = useState(false);
  const checkout = useRef<HTMLButtonElement>(null);
  const current = plans.find((p) => p.id === plan)!;
  const added = products.flatMap((p) => (extras[p.id] ? { ...p, qty: extras[p.id] } : []));
  const delivery = plan === "taster" ? 4 : 0;
  const total = current.price * boxes + added.reduce((sum, p) => sum + p.price * p.qty, 0);
  const steps: TourStep[] = [
    { target: "#roastery-plans", title: "Pick a size", description: "Change it any time, from one box to the next.", placement: "bottom" },
    { target: "#roastery-roast", title: "Tell us how you like it", description: "We choose beans to match.", placement: "top" },
    { target: checkout, title: "Start brewing", description: "Pause or stop whenever you want.", placement: "left" },
  ];

  return (
    <div className={css.column}>
      <Navbar aria-label="Roastery" brand="Roastery" actions={<><Button variant="ghost" icon="circleHelp" onClick={() => setTour(true)}>Show me around</Button><Popover align="end" icon="shoppingBag" label="Box" content={hasBox ? <TextPair title={[`${boxes} × ${current.name}`, ...added.map((p) => `${p.qty} × ${p.name}`)].join(", ")} description={`$${total}, every ${every} weeks`} /> : "Your box is empty."} /><Avatar name={people[0]} size="sm" /></>}>
        <NavbarLink href="#shop">Coffee</NavbarLink>
        <NavbarLink href="#shop" current>Subscriptions</NavbarLink>
        <NavbarLink href="#shop">Brew guides</NavbarLink>
        <NavbarLink href="#shop">Our farms</NavbarLink>
      </Navbar>
      <Divider />
      <div className={css.scroll} style={{ padding: "var(--page-padding)" }}>
        <div className={css.grid} style={{ gridTemplateColumns: "minmax(0, 1fr) 340px", gap: "calc(var(--layout-gap) * 1.5)", alignItems: "start" }}>
          <div className="stack" style={{ gap: "var(--space-8)" }}>
            <div className="stack">
            <div className="row">
              <TextPair size="title" title="Build your subscription" description="Fresh coffee from small farms, roasted the day before it ships." className="grow" />
              <Text as="span" size="sm" tone="muted">Step 2 of 3</Text>
              <Steps total={3} current={2} />
            </div>
            <div id="roastery-plans">
              <PlanCards>
                {plans.map((p) => (
                  <PlanCard key={p.id} name={p.name} description={p.description} price={`$${p.price}`} period="a box" features={p.features} highlighted={p.id === "daily"} highlightLabel="Most loved"
                    actions={plan === p.id ? <Button block icon="check" disabled>Chosen</Button> : <Button block variant={p.id === "daily" ? "fill" : "default"} color={p.id === "daily" ? "primary" : "default"} onClick={() => { setPlan(p.id); setHasBox(true); }}>Choose {p.name}</Button>} />
                ))}
              </PlanCards>
            </div>
            </div>
            <div className="stack">
            <Text as="h3" size="lg" weight="bold">How do you like it?</Text>
            <div id="roastery-roast" className={css.grid} style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
              {roasts.map((r) => <Choice key={r.id} type="radio" name="roastery-roast" title={r.title} description={r.description} icon={r.icon} checked={roast === r.id} onChange={() => setRoast(r.id)} />)}
            </div>
            </div>
            <div className="stack">
              <TextPair size="lg" titleAs="h3" title="Add to your box" description="From the same farms, packed with your coffee." />
              <div className={css.grid} style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
                {products.map((p) => (
                  <Card key={p.id} footer={<div className="row grow"><Text as="span" weight="bold" numeric className="grow">${p.price}</Text><QuantityStepper itemLabel={p.name} max={9} value={extras[p.id] ?? 0} onValueChange={(qty) => { setExtras((all) => ({ ...all, [p.id]: qty })); setHasBox(true); }} /></div>}>
                    <div className="stack stack--tight">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.src} alt={p.alt} className={css.photo} style={{ height: 140, borderRadius: "var(--radius)" }} />
                      <TextPair title={p.name} description={p.description} />
                      <div className="row"><Badge>{p.tag}</Badge></div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
            <div className={css.grid} style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))", alignItems: "start" }}>
              <div className="stack">
                <Text as="h3" size="lg" weight="bold">Good to know</Text>
                <CollapsibleGroup defaultValue="pause">
                  <Collapsible value="pause" title="Can I pause or skip a box?"><Text tone="muted" relaxed>Yes. Skip a box or stop for good from your account, up to the day before we roast.</Text></Collapsible>
                  <Collapsible value="grind" title="Do you grind the beans?"><Text tone="muted" relaxed>Only if you ask. Whole beans stay fresh for longer.</Text></Collapsible>
                  <Collapsible value="ship" title="Where do you deliver?"><Text tone="muted" relaxed>Across Europe, in two to four days.</Text></Collapsible>
                </CollapsibleGroup>
              </div>
              <div className="stack">
                <Text as="h3" size="lg" weight="bold">What people say</Text>
                <Card>
                <div className="stack">
                  <Rating readOnly value={4.7} label="4.7 (1,284 reviews)" aria-label="Average rating" />
                  <Blockquote size="sm" cite="Hana, subscriber since 2023">The strawberry one ruined all other coffee for me.</Blockquote>
                  <div className="row"><Text size="sm" tone="muted" className="grow">Was this helpful?</Text><Feedback size="sm" /></div>
                </div>
                </Card>
              </div>
            </div>
          </div>
          <Frame>
            <Card title="Your box" trailing={hasBox && <Button size="sm" variant="ghost" onClick={() => setEmptying(true)}>Empty</Button>}>
              {hasBox ? (
                <div className="stack">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/strawberries.jpg" alt="Rows of ripe strawberries" className={css.photo} style={{ height: 200, borderRadius: "var(--radius)" }} />
                  <div className="row"><TextPair title={`${current.name}, ${roast} roast`} description="First up: Strawberry Fields" className="grow" /><Badge variant="flat" color="success">In season</Badge></div>
                  {added.map((p) => <div key={p.id} className="row"><Text className="grow">{p.name}</Text><Text tone="muted" numeric>× {p.qty}</Text></div>)}
                  <Segmented block size="sm" aria-label="How often" value={every} onChange={setEvery} items={[{ value: "1", label: "Weekly" }, { value: "2", label: "2 weeks" }, { value: "4", label: "Monthly" }]} />
                  <div className={css.grid} style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
                    <Field label="Boxes"><NumberInput min={1} max={9} value={boxes} onValueChange={(v) => setBoxes(v ?? 1)} /></Field>
                    <Field label="First box"><DatePicker block value={first} min={at(2)} onChange={setFirst} /></Field>
                  </div>
                </div>
              ) : <EmptyState size="sm" icon="shoppingBag" title="Your box is empty" description="Pick a plan to fill it." actions={<Button size="sm" onClick={() => setHasBox(true)}>Put it back</Button>} />}
            </Card>
            <Card>
              <div className="stack">
                <div className="row" style={{ flexWrap: "nowrap" }}><Input aria-label="Gift code" placeholder="Gift code" icon="gift" /><Button onClick={() => toast("That code is not valid")}>Apply</Button></div>
                <div className="stack stack--tight">
                  <div className="row"><Text tone="muted" className="grow">{boxes} × {current.name}</Text><Text numeric>${current.price * boxes}.00</Text></div>
                  {added.map((p) => <div key={p.id} className="row"><Text tone="muted" className="grow">{p.qty} × {p.name}</Text><Text numeric>${p.price * p.qty}.00</Text></div>)}
                  <div className="row"><Text tone="muted" className="grow">Delivery</Text><Text numeric>{delivery ? `$${delivery}.00` : "Free"}</Text></div>
                  <div className="row"><Text weight="bold" className="grow">Each box</Text><Text weight="bold" numeric>${total + delivery}.00</Text></div>
                </div>
                <Button ref={checkout} size="lg" variant="fill" color="primary" disabled={!hasBox} onClick={() => toast({ title: "You are in", description: `First box on ${shortDate(first)}`, color: "success" })}>Continue to payment</Button>
              </div>
            </Card>
          </Frame>
        </div>
      </div>
      <ConfirmDialog open={emptying} title="Empty your box?" description="Your plan and roast choices are kept." confirmLabel="Empty box" danger onCancel={() => setEmptying(false)} onConfirm={() => { setEmptying(false); setHasBox(false); setExtras({}); }} />
      <Tour steps={steps} open={tour} onClose={() => setTour(false)} />
    </div>
  );
}
