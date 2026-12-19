import { basicSetup } from "codemirror";
import { cpp } from "@codemirror/lang-cpp";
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
  completeAnyWord,
  completeFromList,
  startCompletion,
} from "@codemirror/autocomplete";

window.__DPH_CODEMIRROR__ = {
  basicSetup,
  cpp,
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
  startCompletion,
};
