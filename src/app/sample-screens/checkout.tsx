"use client";

import { useRef, useState, type ComponentProps, type FormEvent } from "react";
import { flushSync } from "react-dom";
import {
  Avatar, Badge, Button, Card, Choice, Divider, EmptyState, Field, Frame, Icon, Input, Navbar, NumberInput, PhoneInput, Segmented, Select, Steps, Switch, Text, TextPair, phoneValidity, toast,
} from "@/components";
import { at, people, shortDate } from "./data";
import css from "./sample-screens.module.css";

const cart = [
  { id: "print", name: "Fjord print", detail: "Oak frame, 20 × 28 in", price: 68, qty: 1, src: "/images/fjord.jpg" },
  { id: "mugs", name: "Stoneware mugs", detail: "Set of four, oat", price: 36, qty: 2, emoji: "☕" },
  { id: "throw", name: "Wool throw", detail: "Undyed, 50 × 70 in", price: 94, qty: 1, emoji: "🧶" },
];
const deliveries = [{ id: "standard", title: "Standard", days: 5, price: 0, icon: "package" }, { id: "express", title: "Express", days: 2, price: 12, icon: "truck" }, { id: "next", title: "Next day", days: 1, price: 24, icon: "zap" }] as const;
const codes: Record<string, number> = { SPRING10: 0.1 };
const taxRate = 0.08;
const states = "Alabama,Alaska,Arizona,Arkansas,California,Colorado,Connecticut,Delaware,District of Columbia,Florida,Georgia,Hawaii,Idaho,Illinois,Indiana,Iowa,Kansas,Kentucky,Louisiana,Maine,Maryland,Massachusetts,Michigan,Minnesota,Mississippi,Missouri,Montana,Nebraska,Nevada,New Hampshire,New Jersey,New Mexico,New York,North Carolina,North Dakota,Ohio,Oklahoma,Oregon,Pennsylvania,Rhode Island,South Carolina,South Dakota,Tennessee,Texas,Utah,Vermont,Virginia,Washington,West Virginia,Wisconsin,Wyoming".split(",").map((s) => ({ value: s, label: s }));
const saved = { email: "ada@example.com", "shipping name": people[0], phone: "+15035550142", "shipping street": "418 Alder Street", "shipping city": "Portland", "shipping state": "Oregon", "shipping zip": "97205" };

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const cents = (n: number) => Math.round(n * 100) / 100;
const digits = (text: string, max: number) => text.replace(/\D/g, "").slice(0, max);
const cardNumber = (text: string) => digits(text, 16).replace(/(.{4})(?=.)/g, "$1 ");
const cardExpiry = (text: string) => digits(text, 4).replace(/^(..)(.+)/, "$1 / $2");

type Values = Record<string, string>;

/** What is wrong with each field, by its key. Empty when the order can be placed. */
function findErrors(v: Values, card: boolean, sameBilling: boolean) {
  const errors: Values = {};
  const need = (key: string, message: string, ok = !!v[key]?.trim()) => { if (!ok) errors[key] = message; };
  const address = (kind: string) => {
    need(`${kind} name`, "Enter a full name.");
    need(`${kind} street`, "Enter a street address.");
    need(`${kind} city`, "Enter a city.");
    need(`${kind} state`, "Choose a state.");
    need(`${kind} zip`, "Enter 5 digits.", /^\d{5}$/.test(v[`${kind} zip`] ?? ""));
  };
  need("email", "Enter an email like name@example.com.", /^\S+@\S+\.\S+$/.test(v.email ?? ""));
  need("phone", v.phone ? "Check this number." : "Enter a phone number.", !!v.phone && !phoneValidity(v.phone));
  address("shipping");
  if (card) {
    const [month, year] = (v.expiry ?? "").split(" / ").map(Number);
    need("card", "Enter the full card number.", digits(v.card ?? "", 16).length >= 15);
    // A card works through the last day of its month.
    need("expiry", "Enter a future date.", month >= 1 && month <= 12 && v.expiry.length === 7 && new Date(2000 + year, month) > new Date());
    need("cvc", "3 or 4 digits.", /^\d{3,4}$/.test(v.cvc ?? ""));
    need("holder", "Enter the name on the card.");
  }
  if (!sameBilling) address("billing");
  return errors;
}

export function Checkout() {
  const [items, setItems] = useState(cart);
  const [values, setValues] = useState<Values>({});
  const [delivery, setDelivery] = useState("standard");
  const [method, setMethod] = useState("card");
  const [sameBilling, setSameBilling] = useState(true);
  const [tried, setTried] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [draft, setDraft] = useState("");
  const [code, setCode] = useState("");
  const [badCode, setBadCode] = useState("");
  const form = useRef<HTMLFormElement>(null);

  const shipping = deliveries.find((d) => d.id === delivery)!;
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discount = cents(subtotal * (codes[code] ?? 0));
  const tax = cents((subtotal - discount) * taxRate);
  const total = subtotal - discount + shipping.price + tax;
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  const found = findErrors(values, method === "card", sameBilling);
  const errors = tried ? found : {};
  const detailsDone = !["email", "phone"].some((k) => found[k]) && !Object.keys(found).some((k) => k.startsWith("shipping"));
  const step = placed || detailsDone ? 3 : 2;

  const set = (key: string, value: string) => setValues((v) => ({ ...v, [key]: value }));
  const input = (key: string, label: string, props?: ComponentProps<typeof Input>, format = (text: string) => text) => (
    <Field label={label} error={!!errors[key]} hint={errors[key]}><Input {...props} value={values[key] ?? ""} onChange={(e) => set(key, format(e.target.value))} /></Field>
  );
  const columns = (template: string) => ({ gridTemplateColumns: template, alignItems: "start" });
  const address = (kind: "shipping" | "billing") => (
    <>
      <div className={css.grid} style={columns(kind === "shipping" ? "repeat(2, minmax(0, 1fr))" : "minmax(0, 1fr)")}>
        {input(`${kind} name`, "Full name", { autoComplete: `${kind} name` })}
        {kind === "shipping" && <Field label="Phone" error={!!errors.phone} hint={errors.phone}><PhoneInput value={values.phone ?? ""} onChange={(v) => set("phone", v)} /></Field>}
      </div>
      <div className={css.grid} style={columns("minmax(0, 2fr) minmax(0, 1fr)")}>
        {input(`${kind} street`, "Street address", { autoComplete: `${kind} address-line1` })}
        {input(`${kind} unit`, "Apartment (optional)", { autoComplete: `${kind} address-line2` })}
      </div>
      <div className={css.grid} style={columns("repeat(3, minmax(0, 1fr))")}>
        {input(`${kind} city`, "City", { autoComplete: `${kind} address-level2` })}
        <Field label="State" error={!!errors[`${kind} state`]} hint={errors[`${kind} state`]}><Select block placeholder="Choose" autoComplete={`${kind} address-level1`} options={states} value={values[`${kind} state`] ?? ""} onChange={(e) => set(`${kind} state`, e.target.value)} /></Field>
        {input(`${kind} zip`, "ZIP code", { inputMode: "numeric", autoComplete: `${kind} postal-code` }, (t) => digits(t, 5))}
      </div>
    </>
  );

  const pay = (e: FormEvent) => {
    e.preventDefault();
    if (!items.length) return;
    if (Object.keys(found).length) {
      flushSync(() => setTried(true));
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    setPlaced(true);
    toast({ title: "Order placed", description: `${money(total)} paid. A receipt is on its way to ${values.email}.`, color: "success" });
  };
  const apply = (e: FormEvent) => {
    e.preventDefault();
    const next = draft.trim().toUpperCase();
    if (!next) return;
    if (!Object.hasOwn(codes, next)) return setBadCode(next);
    setCode(next);
    setDraft("");
    setBadCode("");
  };
  const restart = () => { setItems(cart); setValues({}); setDelivery("standard"); setMethod("card"); setSameBilling(true); setCode(""); setDraft(""); setBadCode(""); setTried(false); setPlaced(false); };

  return (
    <div className={css.column}>
      <Navbar aria-label="Fernhill" brand="Fernhill" actions={
        <div className="row" style={{ gap: "var(--space-6)" }}>
          <span className="row"><Icon name="lock" /><Text as="span" size="sm" tone="muted">Secure checkout</Text></span>
          <span className="row"><Text as="span" size="sm" tone="muted">{placed ? "Order placed" : `Step ${step} of 3: ${step === 3 ? "Payment" : "Details"}`}</Text><Steps total={3} current={step} /></span>
        </div>
      } />
      <Divider />
      <div className={css.scroll} style={{ padding: "var(--page-padding)" }}>
        {placed ? (
          <div className={css.grid} style={{ height: "100%", placeContent: "center" }}><EmptyState icon="packageCheck" title="Thank you, your order is in" description={`It arrives ${shortDate(at(shipping.days))} at ${values["shipping street"]}, ${values["shipping city"]}.`} actions={<Button onClick={restart}>Start again</Button>} /></div>
        ) : (
          <div className={css.grid} style={{ gridTemplateColumns: "minmax(0, 1fr) 380px", gap: "calc(var(--layout-gap) * 2)", alignItems: "start" }}>
            <form ref={form} id="fernhill-checkout" noValidate onSubmit={pay} className="stack" style={{ gap: "var(--space-8)" }}>
              <div className="stack">
                <div className="row">
                  <Text as="h3" size="lg" weight="bold" className="grow">Contact</Text>
                  <Text as="span" size="sm" tone="muted">Have an account? <a href="#checkout" className="link" onClick={(e) => { e.preventDefault(); setValues((v) => ({ ...v, ...saved })); toast(`Signed in as ${people[0]}`); }}>Sign in</a></Text>
                </div>
                {input("email", "Email", { type: "email", icon: "mail", autoComplete: "email", placeholder: "name@example.com" })}
              </div>
              <div className="stack">
                <Text as="h3" size="lg" weight="bold">Shipping address</Text>
                {address("shipping")}
              </div>
              <div className="stack">
                <Text as="h3" size="lg" weight="bold">Delivery</Text>
                <div className={css.grid} style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
                  {deliveries.map((d) => <Choice key={d.id} type="radio" name="fernhill-delivery" title={d.title} description={`Arrives ${shortDate(at(d.days))}`} icon={d.icon} trailing={<Text as="span" size="sm" numeric>{d.price ? money(d.price) : "Free"}</Text>} checked={delivery === d.id} onChange={() => setDelivery(d.id)} />)}
                </div>
              </div>
              <div className="stack">
                <Text as="h3" size="lg" weight="bold">Payment</Text>
                <Segmented block aria-label="Payment method" value={method} onChange={setMethod} items={[{ value: "card", label: "Card", icon: "creditCard" }, { value: "PayPal", label: "PayPal", icon: "wallet" }, { value: "Apple Pay", label: "Apple Pay", icon: "smartphone" }]} />
                {method === "card" ? (
                  <>
                    <div className={css.grid} style={columns("minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr)")}>
                      {input("card", "Card number", { icon: "creditCard", inputMode: "numeric", autoComplete: "cc-number", placeholder: "1234 5678 9012 3456" }, cardNumber)}
                      {input("expiry", "Expiry", { inputMode: "numeric", autoComplete: "cc-exp", placeholder: "MM / YY" }, cardExpiry)}
                      {input("cvc", "CVC", { inputMode: "numeric", autoComplete: "cc-csc", placeholder: "123" }, (t) => digits(t, 4))}
                    </div>
                    {input("holder", "Name on card", { autoComplete: "cc-name" })}
                  </>
                ) : <Text tone="muted" relaxed>You confirm the payment in {method} after pressing Pay.</Text>}
                <Switch label="Billing address is the same as shipping" checked={sameBilling} onChange={(e) => setSameBilling(e.target.checked)} />
              </div>
              {!sameBilling && (
                <div className="stack">
                  <Text as="h3" size="lg" weight="bold">Billing address</Text>
                  {address("billing")}
                </div>
              )}
            </form>
            <div style={{ position: "sticky", top: 0 }}>
              <Frame>
                <Card title="Your order" trailing={<Text as="span" size="sm" tone="muted" numeric>{count} {count === 1 ? "item" : "items"}</Text>}>
                  {items.length ? (
                    <div className="stack">
                      {items.map((item) => (
                        <div key={item.id} className="row" style={{ flexWrap: "nowrap", gap: "var(--space-3)" }}>
                          <Avatar name={item.name} src={item.src} emoji={item.emoji} size="xl" shape="square" />
                          <div className="stack stack--tight grow">
                            <div className="row" style={{ alignItems: "baseline" }}><TextPair title={item.name} description={item.detail} className="grow" /><Text as="span" numeric>{money(item.price * item.qty)}</Text></div>
                            <div className="row">
                              <NumberInput size="sm" aria-label={`Quantity of ${item.name}`} min={1} max={9} value={item.qty} onValueChange={(qty) => setItems((all) => all.map((i) => (i.id === item.id ? { ...i, qty: qty ?? 1 } : i)))} containerStyle={{ width: "calc(var(--control-height) * 3.5)" }} />
                              <span className="grow" />
                              <Button size="sm" variant="ghost" icon="trash" style={{ marginInlineEnd: "calc(var(--space-2) * -1)" }} aria-label={`Remove ${item.name}`} onClick={() => setItems((all) => all.filter((i) => i.id !== item.id))} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : <EmptyState size="sm" icon="shoppingBag" title="Your cart is empty" description="Add something to check out." actions={<Button size="sm" onClick={() => setItems(cart)}>Put it all back</Button>} />}
                </Card>
                {items.length > 0 && (
                  <Card>
                    <div className="stack">
                      <form onSubmit={apply}>
                        <Field error={!!badCode} hint={badCode ? `${badCode} is not a valid code.` : undefined}>
                          <div className="row" style={{ flexWrap: "nowrap" }}><Input aria-label="Discount code" placeholder="Try SPRING10" icon="tag" autoComplete="off" containerStyle={{ flex: 1, maxWidth: "none" }} value={draft} onChange={(e) => { setDraft(e.target.value); setBadCode(""); }} /><Button type="submit">Apply</Button></div>
                        </Field>
                      </form>
                      <div className="stack stack--tight">
                        <div className="row"><Text tone="muted" className="grow">Subtotal</Text><Text numeric>{money(subtotal)}</Text></div>
                        {code && <div className="row"><Text tone="muted">Discount</Text><Badge variant="flat" color="success">{code}</Badge><Button size="xs" variant="ghost" icon="x" aria-label={`Remove code ${code}`} onClick={() => setCode("")} /><span className="grow" /><Text numeric>−{money(discount)}</Text></div>}
                        <div className="row"><Text tone="muted" className="grow">Shipping</Text><Text numeric>{shipping.price ? money(shipping.price) : "Free"}</Text></div>
                        <div className="row"><Text tone="muted" className="grow">Tax</Text><Text numeric>{money(tax)}</Text></div>
                        <div className="row"><Text size="lg" weight="bold" className="grow">Total</Text><Text size="lg" weight="bold" numeric>{money(total)}</Text></div>
                      </div>
                      <Button type="submit" form="fernhill-checkout" size="lg" block variant="fill" color="primary" icon="lock">Pay {money(total)}</Button>
                    </div>
                  </Card>
                )}
              </Frame>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
