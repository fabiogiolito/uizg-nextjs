"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { cx } from "./cx";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Card } from "./Card";
import { Choice } from "./Choice";
import { Reveal } from "./Collapsible";
import { Composer } from "./Composer";
import { List, ListItem } from "./List";
import { useLabels } from "./Locale";
import { TextPair } from "./TextPair";

export type Question = {
  id: string;
  prompt: ReactNode;
  description?: ReactNode;
  /** "choice" shows the options; "boolean" shows Yes and No. */
  type?: "choice" | "boolean";
  options?: string[];
  /** Adds an "Other" option that reveals a text field. */
  allowOther?: boolean;
  /** "inline" shows options as buttons in a row; "list" stacks them with dividers, for longer text. */
  layout?: "inline" | "list";
};

export type Answers = Record<string, string>;

export type QuestionnaireProps = {
  questions: Question[];
  onSubmit: (answers: Answers) => void;
  onCancel?: () => void;
  submitLabel?: string;
  className?: string;
};

const OTHER = "__other";
/** The answers of a boolean question, the same in every language. */
const YES_NO = ["Yes", "No"];

/**
 * Step-by-step questions with single-choice answers. Picking an option advances; "Other" reveals a
 * text field. A summary of all answers is shown at the end and can be edited before submitting.
 */
export function Questionnaire({ questions, onSubmit, onCancel, submitLabel, className }: QuestionnaireProps) {
  const t = useLabels();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [other, setOther] = useState("");
  const [otherOpen, setOtherOpen] = useState(false);

  const total = questions.length;
  const done = step >= total;
  const q = questions[step];

  // Steps swap with a view transition: the card morphs to the new size while content slides and fades.
  const vt = useId().replace(/\W/g, "");
  const go = (next: number) => {
    const apply = () => {
      setStep(next);
      setOther("");
      setOtherOpen(false);
    };
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
    const root = document.documentElement;
    root.setAttribute("data-questionnaire-dir", next < step ? "back" : "forward");
    document.startViewTransition(() => flushSync(apply)).finished.finally(() => root.removeAttribute("data-questionnaire-dir"));
  };
  const answer = (value: string) => {
    setAnswers((a) => ({ ...a, [q.id]: value }));
    go(step + 1);
  };
  const back = () => go(Math.max(0, step - 1));
  const options = q ? (q.type === "boolean" ? YES_NO : (q.options ?? [])) : [];
  const answerLabel = (item: Question, value: string) => (item.type === "boolean" ? { Yes: t.yes, No: t.no }[value] : undefined) ?? value;
  const current = q ? answers[q.id] : undefined;
  const currentIsOther = current !== undefined && !options.includes(current);
  const list = q?.layout === "list";
  // onClick rather than onChange: a radio that is already checked (after going back) fires no change
  // event, but clicking it should still confirm the answer and move forward.
  const choice = (value: string, label: string, checked: boolean, onPick: () => void) => (
    <Choice
      key={value}
      inline={!list}
      variant={list ? "plain" : "default"}
      type="radio"
      name={`q-${q.id}`}
      value={value}
      title={label}
      checked={checked}
      onChange={() => {}}
      onClick={onPick}
    />
  );

  return (
    <Card
      className={cx("questionnaire", className)}
      style={{ viewTransitionName: `questionnaire-${vt}`, viewTransitionClass: "questionnaire" } as CSSProperties}
      footer={done ? <Button variant="fill" color="primary" icon="send" onClick={() => onSubmit(answers)}>{submitLabel ?? t.sendAnswers}</Button> : undefined}
    >
      <div className="questionnaire__body" style={{ viewTransitionName: `questionnaire-body-${vt}`, viewTransitionClass: "questionnaire-body" } as CSSProperties}>
        <div className="questionnaire__header">
          {done ? (
            <TextPair title={t.reviewAnswers} description={t.reviewAnswersHint} className="questionnaire__question" />
          ) : (
            <TextPair title={q.prompt} description={q.description} className="questionnaire__question" />
          )}
          <div className="questionnaire__controls">
            {(step > 0 || done) && (
              <Button size="sm" variant="ghost" icon="arrowLeft" aria-label={t.back} className="questionnaire__back" onClick={back} />
            )}
            <Badge>{done ? t.review : t.countOf(step + 1, total)}</Badge>
            {onCancel && <Button size="sm" variant="ghost" icon="x" aria-label={t.dismiss} onClick={onCancel} />}
          </div>
        </div>

        {done ? (
          <List bordered>
            {questions.map((item, i) => (
              <ListItem key={item.id} label={item.prompt} description={answers[item.id] === undefined ? t.skipped : answerLabel(item, answers[item.id])} trailing={t.edit} onClick={() => go(i)} />
            ))}
          </List>
        ) : (
          <div className="questionnaire__answers">
            <div className={list ? "choice-list" : "row"}>
              {options.map((o) => choice(o, answerLabel(q, o), current === o && !otherOpen, () => answer(o)))}
              {q.allowOther &&
                choice(OTHER, t.other, otherOpen || currentIsOther, () => {
                  setOtherOpen(true);
                  if (currentIsOther) setOther(current);
                })}
            </div>
            <Reveal open={otherOpen}>
              <div className="questionnaire__other">
                <Composer
                  value={other}
                  onChange={setOther}
                  onSubmit={() => answer(other.trim())}
                  placeholder={t.answerPlaceholder}
                  submitLabel={t.continue}
                  submitIcon="arrowRight"
                  submitIconPosition="trailing"
                  expanded
                  focus={otherOpen}
                  ariaLabel={t.yourAnswer}
                />
              </div>
            </Reveal>
          </div>
        )}
      </div>
    </Card>
  );
}
