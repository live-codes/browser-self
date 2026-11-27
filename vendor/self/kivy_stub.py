"""Headless stand-in for Kivy.

The Self interpreter imports its GUI object classes eagerly, even when only the
core language is used.  Pyodide has no Kivy, so these minimal modules satisfy the
imports and the few constructions that happen at startup.  Nothing here draws or
handles events; GUI Self code is out of scope for the playground.
"""

import sys
import types


class Widget:
    def __init__(self, **kwargs):
        self.text = ""
        self.size_hint = (1.0, 1.0)
        self.size_hint_x = 1.0
        self.size_hint_y = 1.0
        self.pos_hint = {}
        self.pos = [0, 0]
        self.size = [100, 100]
        self.orientation = "vertical"
        self.background_color = [0, 0, 0, 0]
        self.minimum_height = 0
        self.minimum_width = 0
        self.children = []
        self.__dict__.update(kwargs)

    def bind(self, **kwargs):
        return self

    def add_widget(self, widget):
        self.children.append(widget)

    def remove_widget(self, widget):
        if widget in self.children:
            self.children.remove(widget)

    def get_parent_window(self):
        return None


class DragBehavior:
    pass


class ListProperty:
    def __init__(self, *args, **kwargs):
        pass

    def __get__(self, instance, owner=None):
        return None

    def __set__(self, instance, value):
        instance.__dict__["_list_property"] = value


class Builder:
    @staticmethod
    def load_string(_source):
        return None


class App:
    def run(self):
        return None


class Window:
    width = 1
    height = 1


def _module(name, **attrs):
    module = types.ModuleType(name)
    module.__dict__.update(attrs)
    sys.modules[name] = module
    if "." in name:
        parent_name, child = name.rsplit(".", 1)
        parent = sys.modules.get(parent_name)
        if parent is not None:
            setattr(parent, child, module)
    return module


def install():
    kivy = _module("kivy")
    _module("kivy.app", App=App)
    _module("kivy.core")
    _module("kivy.core.window", Window=Window)
    _module("kivy.lang", Builder=Builder)
    _module("kivy.properties", ListProperty=ListProperty)
    _module("kivy.uix")
    _module("kivy.uix.behaviors", DragBehavior=DragBehavior)
    _module("kivy.uix.boxlayout", BoxLayout=type("BoxLayout", (Widget,), {}))
    _module("kivy.uix.button", Button=type("Button", (Widget,), {}))
    _module("kivy.uix.floatlayout", FloatLayout=type("FloatLayout", (Widget,), {}))
    _module("kivy.uix.gridlayout", GridLayout=type("GridLayout", (Widget,), {}))
    _module("kivy.uix.label", Label=type("Label", (Widget,), {}))
    _module("kivy.uix.scrollview", ScrollView=type("ScrollView", (Widget,), {}))
    _module("kivy.uix.textinput", TextInput=type("TextInput", (Widget,), {}))
    kivy.__path__ = []
    return kivy
