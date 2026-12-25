import { basicSetup } from "codemirror";
import { cpp } from "@codemirror/lang-cpp";
import { rust } from "@codemirror/lang-rust";
import { go } from "@codemirror/lang-go";
import { python } from "@codemirror/lang-python";
import { sql } from "@codemirror/lang-sql";
import { EditorView, keymap, Decoration, WidgetType } from "@codemirror/view";
import { EditorState, StateField, StateEffect, Prec } from "@codemirror/state";
import {
  indentUnit,
  HighlightStyle,
  syntaxHighlighting,
} from "@codemirror/language";
import { indentMore, indentLess } from "@codemirror/commands";
import { tags } from "@lezer/highlight";
import {
  acceptCompletion,
  completeAnyWord,
  completeFromList,
  completionStatus,
  startCompletion,
} from "@codemirror/autocomplete";

window.__DPH_CODEMIRROR__ = {
  basicSetup,
  cpp,
  rust,
  go,
  python,
  sql,
  EditorView,
  keymap,
  Decoration,
  WidgetType,
  EditorState,
  StateField,
  StateEffect,
  Prec,
  indentUnit,
  indentMore,
  indentLess,
  HighlightStyle,
  syntaxHighlighting,
  tags,
  completeAnyWord,
  completeFromList,
  completionStatus,
  acceptCompletion,
  startCompletion,
};
