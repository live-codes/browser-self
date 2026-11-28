/*! @live-codes/self - MIT. IIFE build, sets self.selfTs.
 *  importScripts('self.global.js') then self.selfTs.createInterpreter().
 *  Self core modules and the interpreter are embedded; no assets are fetched at run time. */
"use strict";var selfTs=(()=>{var Mt=Object.defineProperty;var Bo=Object.getOwnPropertyDescriptor;var Ro=Object.getOwnPropertyNames;var Eo=Object.prototype.hasOwnProperty;var Po=(o,t)=>{for(var e in t)Mt(o,e,{get:t[e],enumerable:!0})},Do=(o,t,e,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of Ro(t))!Eo.call(o,s)&&s!==e&&Mt(o,s,{get:()=>t[s],enumerable:!(i=Bo(t,s))||i.enumerable});return o};var zo=o=>Do(Mt({},"__esModule",{value:!0}),o);var We={};Po(We,{AnnotatedList:()=>Z,ArgumentSlotNode:()=>R,BinaryMessageNode:()=>P,BinarySlotNode:()=>st,BlockNode:()=>z,COLORS:()=>L,CONFIG:()=>C,CodeNode:()=>E,DataSlotNode:()=>Q,FloatNode:()=>it,HeadlessWidget:()=>k,IntegerNode:()=>et,Interpreter:()=>ot,KeywordMessageNode:()=>H,KeywordSlotNode:()=>lt,Messages:()=>n,Node:()=>h,OBJECT_COLORS:()=>Dt,ParentSlotNode:()=>q,Parser:()=>N,RegularObjectNode:()=>A,ResendNode:()=>V,SELF_VERSION:()=>Ao,SelfBoolean:()=>x,SelfButton:()=>ut,SelfByteVector:()=>_,SelfCanvas:()=>gt,SelfContainer:()=>mt,SelfException:()=>f,SelfFalse:()=>G,SelfFloat:()=>y,SelfGUIObject:()=>j,SelfInteger:()=>b,SelfLabel:()=>ft,SelfLobby:()=>M,SelfObject:()=>g,SelfObjectPrinter:()=>tt,SelfObjectVector:()=>W,SelfParsingError:()=>I,SelfScrollableContainer:()=>X,SelfSlot:()=>d,SelfString:()=>m,SelfTextGUIObject:()=>Y,SelfTextInput:()=>pt,SelfTrue:()=>$,StringNode:()=>D,UnaryMessageNode:()=>B,addColor:()=>O,convertDAndOEscapesToX:()=>Be,createInterpreter:()=>Le,formatFloat:()=>xt,formatMessage:()=>c,getFirstExpressionIfMethod:()=>wt,rawStringToNormalString:()=>Ee,readSelfFile:()=>Ot,removeBackslashFromBackslashQuestionMark:()=>Re,selfFileNames:()=>Se,writeSelfFile:()=>ye});var n={LOOKUP_ERROR_GENERIC:"Lookup error",LOOKUP_ERROR_NO_SLOT:"Lookup error, '{}' not found",LOOKUP_ERROR_MULTIPLE_SLOTS:"Lookup error: more than one matching slot for the name '{}'",NOT_A_KEYWORD_SLOT:"Not a keyword slot",INVALID_NUMBER_ARG_SLOTS:"Wrong number of argument slots",INVALID_UNARY_RECEIVER:"Attempted to pass unary message to invalid receiver.",INVALID_BINARY_RECEIVER:"Attempted to pass binary message to invalid receiver.",INVALID_KEYWORD_RECEIVER:"Attempted to pass keyword message to invalid receiver.",SYNTAX_ERROR_AT_TOKEN:"Syntax error at token: '{}'",INVALID_ESCAPE_CHARACTER:"Invalid escape character: '{}'.",EMPTY_OBJECT_WITH_ARG:"Empty objects cannot have arguments.",INVALID_PRIMITIVE_OPERANDS:"Invalid operands for primitive '{}': '{}' and '{}'",PRIMITIVE_NOT_DEFINED:"Primitive '{}' not defined",GENERIC_ERROR:"Unknown error occurred: {}.",INVALID_BASE:"Integers may only be written using bases from 2 to 36.",INVALID_DIGIT:"The digit '{}' is not appropriate for the base '{}'.",NUMBER_NOT_VERIFIED:"The {} '{}' in the input was never verified.",MULTIPLE_EXPRESSIONS_IN_SUB_EXPRESSION:"Cannot have multiple expressions inside a sub-expression",SLOT_ALREADY_DEFINED:"The slot '{}' is already defined.",NO_DELEGATEE_SLOT:"No '{}' delegatee slot was found.",ENCLOSING_METHOD_HAS_RETURNED:"Cannot run a block after its enclosing method has returned.",BAD_TYPE_ERROR:"The '{}' primitive failed. Either the receiver or one of its arguments are of a bad type.",LOBBY_OBJECT_FAILED:"Failed to assign '{}' from lobby. Objects may not function as intended.",FILE_NOT_FOUND:"Could not find the file '{}'.",IMMUTABLE_ERROR:"Can not modify an immutable string.",BOOTSTRAP_FAILED:"Bootstrap initialization failed. Unexpected behavior may occur.",PROXY_ERROR:"An error occurred while calling the proxy method '{}'.",ADD_WIDGET_ERROR:"An error occurred while adding a widget.",REMOVE_WIDGET_ERROR:"An error occurred while removing a widget."};function c(o,...t){let e=0;return o.replace(/\{\}/g,()=>String(t[e++]))}var f=class extends Error{constructor(t){super(t),this.name="SelfException"}},I=class extends Error{constructor(t){super(t),this.name="SelfParsingError"}};var C={MAX_OBJECT_DEPTH:2,MAX_LIST_LENGTH:7,COLOR:!1,TAB_SIZE:2,LIMIT_SLOT_ANNOTATIONS:!0,LIMIT_CODE:!0,MAX_ANNOTATION_SIZE:30,USE_CODE_STRING:!0,USE_ALT_STRING:!1,REMOVE_ANNOTATIONS:!0,USE_TEST_PRINTER:!1},L={HEADER:"\x1B[95m",YELLOW:"\x1B[38;2;255;230;120m",BLUE:"\x1B[38;2;140;255;215m",GREEN:"\x1B[38;2;0;255;0m",RED:"\x1B[38;2;180;60;60m",ORANGE:"\x1B[38;2;255;140;60m",ENDC:"\x1B[0m"},Dt={warn:L.RED,annotation:L.ORANGE,code:L.BLUE,type:L.YELLOW,slot_name:L.HEADER};function O(o,t){return C.COLOR?`${Dt[t]}${o}${L.ENDC}`:o}var vt=new Map;function zt(o){vt.clear();for(let[t,e]of o)vt.set(t,e)}function Nt(o){return vt.get(o)}function Lt(o){return o?"True":"False"}function No(o){return o==null?"None":"["+o.map(t=>`'${t}'`).join(", ")+"]"}var d=class o{name;value;isImmutable;keywordList;annotations;declaredCtx;constructor(t,e,i=!1,s,l=[]){this.name=t,this.value=e,this.isImmutable=i,this.keywordList=s,this.annotations=[...l],this.declaredCtx=void 0}toString(){return`SelfSlot:{name='${this.name}', value={${this.value===void 0?"None":this.value}}, is_immutable='${Lt(this.isImmutable)}', keyword_list='${No(this.keywordList)}', annotations='${this.annotations.join("-")}'}`}callMethod(t,e=[]){if(this.value&&this.value.code){let i=this.value.clone();i.isBlockMethod||i.parentSlots.set("self",new o("self",t,!0));let s=0;for(let r of i.argSlots.keys())i.slots.set(r,new o(r,e[s])),s+=1;i.declaredCtx=this.declaredCtx,i.code=null;let l=this.value.code.interpret(i);return i.hasReturned=!0,l}return this.value}clone(){let t=Object.create(Object.getPrototypeOf(this));return Object.assign(t,this),t.annotations=[...this.annotations],t}asDict(t,e){return{type:this.constructor.name,name:this.name,annotations:this.annotations,value:this.value&&e?this.value.asDict(t):null,is_immutable:this.isImmutable}}},g=class{slots;argSlots;parentSlots;annotation;code;nonlocalReturn;nonlocalReturnContext;isBlockMethod;hasReturned;codeString;altString;guiRepresentation;name;declaredCtx;constructor(t={}){this.slots=t.slots??new Map,this.argSlots=t.argSlots??new Map,this.parentSlots=t.parentSlots??new Map,this.annotation=t.annotation??null,this.code=t.code??null,this.nonlocalReturn=!1,this.nonlocalReturnContext=null,this.isBlockMethod=!1,this.hasReturned=!1,this.codeString=t.codeString??null,this.altString=t.altString??null,this.guiRepresentation=null,this.name=null,this.declaredCtx=t.declaredCtx??null}toString(){let t=`SelfObject:{ '${this.annotation}' Slots = [`;for(let e of this.slots.keys())t+=`${this.slots.get(e)},`;t+="], Argument Slots = [";for(let e of this.argSlots.keys())t+=`${this.argSlots.get(e)},`;t+="], Parent Slots = [";for(let e of this.parentSlots.keys())t+=`${this.parentSlots.get(e)},`;return t+=`], code={${this.code===null?"None":this.code}}`,t+=`, nonlocal_return=${Lt(this.nonlocalReturn)}`,t+"}"}passUnaryMessage(t){return t[0]==="_"?this.handlePrimitiveMethod(t):this.lookup(t,new Set).callMethod(this)}passBinaryMessage(t,e){return this.lookup(t,new Set).callMethod(this,[e])}passKeywordMessage(t,e){return t[0]==="_"?this.handlePrimitiveMethod(t,e):this.lookup(t,new Set).callMethod(this,e)}handlePrimitiveMethod(t,e){let i=Nt(t);if(!i)throw new f(c(n.PRIMITIVE_NOT_DEFINED,t));return i(this,e)}lookup(t,e){let i=this.lookupHelper(t,e);if(i.size===1)return i.values().next().value;throw i.size===0?new f(c(n.LOOKUP_ERROR_NO_SLOT,t)):new f(c(n.LOOKUP_ERROR_MULTIPLE_SLOTS,t))}lookupHelper(t,e){if(e.has(this))return new Set;let i=this.slots.get("l "),s=i?i.value:this;if(this.slots.has(t)){let l=this.slots.get(t);return l.declaredCtx=s,new Set([l])}if(this.parentSlots.has(t)){let l=this.parentSlots.get(t);return l.declaredCtx=s,new Set([l])}return this.parentLookup(t,e)}parentLookup(t,e){let i=new Set;for(let s of this.parentSlots.keys()){let l=new Set(e);l.add(this),i=Lo(i,this.parentSlots.get(s).value.lookupHelper(t,l))}return i}setSlot(t,e){let i=this.lookup(t,new Set);if(i.isImmutable)throw new f(c(n.LOOKUP_ERROR_NO_SLOT,t+":"));i.value=e}setNonlocalReturn(t){this.nonlocalReturn=t}undirectedResend(t,e){let i=this.getNonBlockParent(),s=this.declaredCtx.parentLookup(t,new Set);if(s.size===0)throw new f(c(n.LOOKUP_ERROR_NO_SLOT,t));if(s.size===1)return s.values().next().value.callMethod(i,e);throw new f(c(n.LOOKUP_ERROR_MULTIPLE_SLOTS,t))}directedResend(t,e,i){let s=this.getNonBlockParent(),l=this.declaredCtx;if(!l.slots.has(t)&&!l.parentSlots.has(t))throw new f(c(n.NO_DELEGATEE_SLOT,t));return(l.slots.has(t)?l.slots.get(t).value.lookup(e,new Set):l.parentSlots.get(t).value.lookup(e,new Set)).callMethod(s,i)}copySlotsOf(t){this.slots=t.slots,this.argSlots=t.argSlots,this.parentSlots=t.parentSlots}clone(){let t=Object.create(Object.getPrototypeOf(this));return Object.assign(t,this),t.slots=new Map([...this.slots].map(([e,i])=>[e,i.clone()])),t.argSlots=new Map([...this.argSlots].map(([e,i])=>[e,i.clone()])),t.parentSlots=new Map([...this.parentSlots].map(([e,i])=>[e,i.clone()])),t.guiRepresentation=null,t}asDict(t){let e=!t.includes(this);t.push(this);let i=0,s=()=>(i+=1,i-1<C.MAX_LIST_LENGTH+2),l={};for(let w of this.parentSlots.keys())s()&&(l[w+"*"]=this.parentSlots.get(w).asDict(t,e));let r={};for(let w of this.argSlots.keys())s()&&(r[":"+w]=this.argSlots.get(w).asDict(t,e));let a={};for(let w of this.slots.keys())!this.argSlots.has(w)&&s()&&(a[w]=this.slots.get(w).asDict(t,e));let p={...l,...r,...a};"*"in p&&(p["(parent)*"]=p["*"],delete p["*"]),"l "in p&&(p["(lexicalParent)"]=p["l "],delete p["l "]);let T={type:this.constructor.name,annotation:this.annotation,slots:p,code_string:this.codeString,code:this.code,alt_string:!1};return this.altString&&(T.alt_string=!0),T}getName(){return this.name??"a slots object"}getNonBlockParent(){if(this.parentSlots.has("self"))return this.parentSlots.get("self").value;if(this.parentSlots.has(""))return this.parentSlots.get("").value.getNonBlockParent();throw new f(c(n.LOOKUP_ERROR_NO_SLOT,"self"))}};function Lo(o,t){let e=new Set(o);for(let i of t)e.add(i);return e}var b=class extends g{value;constructor(t,e){if(super(),e)for(let[i,s]of e)this.slots.set(i,s);this.value=typeof t=="number"?t:Number(t),this.name=String(this.getValue());try{let i=M.getLobby().slots.get("traits").value.passUnaryMessage("smallInt");this.parentSlots.set("parent",new d("parent",i))}catch{}}getValue(){return this.value}toString(){return`SelfInteger: (value='${this.value}')`}asDict(t){let e=super.asDict(t);return e.annotation=this.value,e.alt_string=!0,e}},y=class extends g{value;constructor(t,e){if(super(),e)for(let[i,s]of e)this.slots.set(i,s);this.value=typeof t=="number"?t:Number(t),this.name=String(this.getValue());try{let i=M.getLobby().slots.get("traits").value.passUnaryMessage("float");this.parentSlots.set("parent",new d("parent",i))}catch{}}getValue(){return this.value}toString(){return`SelfFloat: (value='${this.value}')`}asDict(t){let e=super.asDict(t);return e.annotation=this.value,e.alt_string=!0,e}},$=class o extends g{static instanceValue=null;constructor(){super(),this.name="true",o.instanceValue=this}static instance(){return o.instanceValue||new o,o.instanceValue}getValue(){return!0}toString(){return"true"}asDict(t){let e=super.asDict(t);return e.alt_string=!0,e}},G=class o extends g{static instanceValue=null;constructor(){super(),this.name="false",o.instanceValue=this}static instance(){return o.instanceValue||new o,o.instanceValue}getValue(){return!1}toString(){return"false"}asDict(t){let e=super.asDict(t);return e.alt_string=!0,e}};function x(o){return o?$.instance():G.instance()}var W=class extends g{indexable;constructor(t={}){super(t),this.name="a vector",this.indexable=t.indexable??[]}asDict(t){let e=!t.includes(this),i=super.asDict(t);i.slots={};for(let s=0;s<this.indexable.length;s++){let l=`<${s}>`,r=new d(l,this.indexable[s]);i.slots[l]=r.asDict([...t],e)}return i}},_=class extends W{constructor(t,e){if(super(),e)for(let[i,s]of e)this.slots.set(i,s);this.indexable=[...t].map(i=>new b(i.charCodeAt(0)))}toString(){return`SelfByteVector: ${this.indexable.map(t=>t.toString())}`}asDict(t){let e=super.asDict(t);return e.annotation=this.indexable.map(i=>i.getValue()),e.alt_string=!0,e}},m=class extends _{constructor(t,e,i=!0){if(super(t),this.name=`'${this.getValue()}'`,e)for(let[s,l]of e)this.slots.set(s,l);if(i)try{let s=M.getLobby().slots.get("traits").value.passUnaryMessage("canonicalString");this.parentSlots.set("parent",new d("parent",s))}catch{}}getValue(){return this.indexable.map(t=>String.fromCharCode(t.getValue())).join("")}toString(){return`SelfString: (indexable=${this.indexable.map(t=>t.toString())})`}asDict(t){let e;return C.USE_ALT_STRING?(t.push(this),e={}):e=super.asDict(t),e.type="SelfString",e.annotation=this.getValue(),e.alt_string=!0,e}},k=class{text;sizeHint;posHint;pos;size;width;height;orientation;backgroundColor=[0,0,0,0];children;parent;minimumHeight=0;minimumWidth=0;callbacks;constructor(t={}){this.text=t.text??"",this.sizeHint=t.size_hint??[1,1],this.posHint=t.pos_hint??{x:0,y:0},this.pos=t.pos??[0,0],this.size=t.size??[100,100],this.width=t.width??this.size[0],this.height=t.height??this.size[1],this.orientation=t.orientation??"vertical",this.background_color=t.background_color??[0,0,0,0],this.children=[],this.parent=null,this.minimum_height=0,this.minimum_width=0,this.callbacks=new Map,Object.assign(this,t)}get size_hint(){return this.sizeHint}set size_hint(t){this.sizeHint=t}get size_hint_x(){return this.sizeHint[0]}set size_hint_x(t){this.sizeHint=[t,this.sizeHint[1]]}get size_hint_y(){return this.sizeHint[1]}set size_hint_y(t){this.sizeHint=[this.sizeHint[0],t]}get pos_hint(){return this.posHint}set pos_hint(t){this.posHint=t}get background_color(){return this.backgroundColor}set background_color(t){this.backgroundColor=t}get minimum_height(){return this.minimumHeight}set minimum_height(t){this.minimumHeight=t}get minimum_width(){return this.minimumWidth}set minimum_width(t){this.minimumWidth=t}bind(t){for(let[e,i]of Object.entries(t))this.callbacks.set(e,i)}dispatch(t){let e=this.callbacks.get(t);e&&e(this)}add_widget(t){t.parent=this,this.children.push(t)}remove_widget(t){let e=this.children.indexOf(t);e>=0&&this.children.splice(e,1),t.parent===this&&(t.parent=null)}get_parent_window(){return null}},j=class extends g{kivyWidget;constructor(){super(),this.name="a gui object",this.kivyWidget=new k}add_widget(t){try{this.kivyWidget.add_widget(t.kivyWidget)}catch{throw new f(n.ADD_WIDGET_ERROR)}return this}remove_widget(t){try{this.kivyWidget.remove_widget(t.kivyWidget)}catch{throw new f(n.REMOVE_WIDGET_ERROR)}return this}close(t){try{this.kivyWidget.parent?.remove_widget(this.kivyWidget)}catch{throw new f(n.REMOVE_WIDGET_ERROR)}return this}set_position(t){return this.kivyWidget.pos_hint={x:t.slots.get("x").value.getValue(),y:t.slots.get("y").value.getValue()},this}get_position(t){let e=this.kivyWidget.pos_hint;return new g({slots:new Map([["x",new d("x",new y(e.x))],["y",new d("y",new y(e.y))]])})}set_size(t){let e=this.slots.get("gui_parent")?.value;return e instanceof X?(this.kivyWidget.width=t.slots.get("width").value.getValue()*e.kivyWidget.width,this.kivyWidget.height=t.slots.get("height").value.getValue()*e.kivyWidget.height):this.kivyWidget.size_hint=[t.slots.get("width").value.getValue(),t.slots.get("height").value.getValue()],this}get_size(t){let e=this.slots.get("gui_parent")?.value,i;return e instanceof X?i=[this.kivyWidget.width/e.kivyWidget.width,this.kivyWidget.height/e.kivyWidget.height]:i=this.kivyWidget.size_hint,new g({slots:new Map([["width",new d("width",new y(Number(i[0])))],["height",new d("height",new y(Number(i[1])))]])})}set_color(t){return this.kivyWidget.background_color=[t.slots.get("r").value.getValue(),t.slots.get("g").value.getValue(),t.slots.get("b").value.getValue(),t.slots.get("a").value.getValue()],this}},Y=class extends j{get_text(t){return new m(this.kivyWidget.text)}set_text(t){return this.kivyWidget.text=t.getValue(),this}},dt=class extends k{static MAX_FONT_SIZE=16;static FONT_SCALE_RATE=86;static TEXT_AREA=[1,1]},ut=class extends Y{constructor(){super(),this.kivyWidget=new dt({text:"New Button",pos_hint:{x:0,y:0}}),this.kivyWidget.bind({on_press:t=>this.on_press_callback(t),on_release:t=>this.on_release_callback(t)})}on_press_callback(t){try{this.passUnaryMessage("onPress")}catch{}}on_release_callback(t){try{this.passUnaryMessage("onRelease")}catch{}}clone(){let t=super.clone();return t.kivyWidget=new dt({text:this.kivyWidget.text,size_hint:this.kivyWidget.size_hint,pos_hint:this.kivyWidget.pos_hint}),t.kivyWidget.bind({on_press:e=>t.on_press_callback(e),on_release:e=>t.on_release_callback(e)}),t}toString(){return"SelfButton"}},bt=class extends k{static MAX_FONT_SIZE=16;static FONT_SCALE_RATE=86;static TEXT_AREA=[.95,1]},ft=class extends Y{constructor(){super(),this.kivyWidget=new bt({text:"New Label",pos_hint:{x:0,y:0}})}clone(){let t=super.clone();return t.kivyWidget=new bt({text:this.kivyWidget.text,size_hint:this.kivyWidget.size_hint,pos_hint:this.kivyWidget.pos_hint}),t}toString(){return`SelfLabel: text='${this.kivyWidget.text}' size_hint=${this.kivyWidget.size_hint} pos_hint=${JSON.stringify(this.kivyWidget.pos_hint)}`}},pt=class extends Y{constructor(){super(),this.kivyWidget=new k({text:"",pos_hint:{x:0,y:0},size_hint:[1,1]})}clone(){let t=super.clone();return t.kivyWidget=new k({text:this.kivyWidget.text,size_hint:this.kivyWidget.size_hint,pos_hint:this.kivyWidget.pos_hint}),t}toString(){return"SelfTextInput"}},ct=class extends k{constructor(t={}){super(t),this.background_color=[.1,.4,.4,1],this.size_hint=t.size_hint??[1,1]}},mt=class extends j{constructor(){super(),this.kivyWidget=new ct}get_orientation(t){return new m(this.kivyWidget.orientation)}set_orientation(t){return this.kivyWidget.orientation=t.getValue(),this}set_position(t){let e=this.kivyWidget.get_parent_window(),i=e?e.width:1,s=e?e.height:1;return this.kivyWidget.pos=[t.slots.get("x").value.getValue()*i,t.slots.get("y").value.getValue()*s],this}get_position(t){let e=this.kivyWidget.get_parent_window(),i=e?e.width:1,s=e?e.height:1,l=this.kivyWidget.pos;return new g({slots:new Map([["x",new d("x",new y(l[0]/i))],["y",new d("y",new y(l[1]/s))]])})}clone(){let t=super.clone();return t.kivyWidget=new ct({size_hint:this.kivyWidget.size_hint,pos_hint:this.kivyWidget.pos_hint,orientation:this.kivyWidget.orientation,background_color:this.kivyWidget.background_color}),t}},gt=class extends j{constructor(t=null){super(),this.kivyWidget=new k}toString(){return"SelfCanvas"}},yt=class extends k{},St=class extends k{},X=class extends j{verticalOrientation;layout;constructor(){super(),this.verticalOrientation=!0,this.layout=new yt,this.kivyWidget=new St,this.setup_object()}setup_object(){this.kivyWidget=new St,this.layout=new yt,this.kivyWidget.add_widget(this.layout)}add_widget(t){try{if(this.verticalOrientation){let e=t.kivyWidget.size_hint_y;t.kivyWidget.size_hint_y=null,t.kivyWidget.height=e*this.kivyWidget.height}else{let e=t.kivyWidget.size_hint_x;t.kivyWidget.size_hint_x=null,t.kivyWidget.width=e*this.kivyWidget.width}this.layout.add_widget(t.kivyWidget)}catch{throw new f(n.ADD_WIDGET_ERROR)}return this}get_orientation(t){return new m(this.verticalOrientation?"vertical":"horizontal")}set_orientation_clone(t){return this.verticalOrientation=t.getValue()==="vertical",this.setup_object(),this}remove_widget(t){try{this.layout.remove_widget(t.kivyWidget)}catch{throw new f(n.REMOVE_WIDGET_ERROR)}return this}clone(){let t=super.clone();return t.setup_object(),t.kivyWidget.size_hint=this.kivyWidget.size_hint,t.kivyWidget.size=this.kivyWidget.size,t.kivyWidget.pos_hint=this.kivyWidget.pos_hint,t}},M=class o extends g{static lobby=null;constructor(){let t=new Map;t.set("lobby",new d("lobby",void 0)),t.set("mixins",new d("mixins",new g({annotation:"mixins",altString:!0}))),t.set("shell",new d("shell",new g({annotation:"shell",altString:!0}))),t.set("traits",new d("traits",new g({annotation:"traits",altString:!0})));let e=new Map;e.set("vector",new d("vector",new W)),e.set("nil",new d("nil",new g({annotation:"nil",altString:!0}))),e.set("byteVector",new d("byteVector",new _(""))),e.set("string",new d("string",new m("",void 0,!1))),e.set("mutableString",new d("mutableString",new m("",void 0,!1))),e.set("container",new d("container",new mt)),e.set("textInput",new d("textInput",new pt)),e.set("button",new d("button",new ut)),e.set("label",new d("label",new ft)),e.set("canvas",new d("canvas",new gt(null))),e.set("scrollableContainer",new d("scrollableContainer",new X));let i=new Map;i.set("defaultBehavior",new d("defaultBehavior",new g({annotation:"defaultBehavior",altString:!0}))),i.set("globals",new d("globals",new g({slots:e,annotation:"globals",altString:!0}))),super({slots:t,parentSlots:i}),t.get("lobby").value=this,this.name="lobby",o.lobby=this}toString(){let t="SelfObject:{Slots = [";for(let e of this.slots.keys())t+=e==="lobby"?"lobby,":`${this.slots.get(e)},`;t+="], Argument Slots = [";for(let e of this.argSlots.keys())t+=`${this.argSlots.get(e)},`;t+="], Parent Slots = [";for(let e of this.parentSlots.keys())t+=`${this.parentSlots.get(e)},`;return t+=`], code={${this.code===null?"None":this.code}}`,t+"}"}static getLobby(){return o.lobby||(o.lobby=new o),o.lobby}asDict(t){let e=super.asDict(t);return e.alt_string=!0,e}};var h=class{toString(){return this.constructor.name}verifySyntax(){}};function U(o){return o==null?"None":String(o)}function It(o){return"["+o.map(t=>t.toString()).join(", ")+"]"}function Wt(o){return"["+o.map(t=>`'${t}'`).join(", ")+"]"}var E=class extends h{expressions;hasCaret=!1;containedInBlock=!1;constructor(t){super(),this.expressions=t}toString(){return`Code: (expression_list=${It(this.expressions)}, has_caret=${this.hasCaret})`}interpret(t){for(;;){let e=null;if(this.containedInBlock){for(e=t.parentSlots.get("").value;e.isBlockMethod;)e=e.parentSlots.get("").value;if(e.hasReturned)throw new f(n.ENCLOSING_METHOD_HAS_RETURNED)}let i=!1,s;for(let l of this.expressions){if(l instanceof B&&l.message==="_Restart"){l.expression&&l.expression.interpret(t),i=!0;break}if(s=l.interpret(t),s.nonlocalReturn)return s.nonlocalReturnContext===t&&s.setNonlocalReturn(!1),s}if(s===void 0&&(s=t),s.nonlocalReturnContext=e,!i){if(this.hasCaret&&this.containedInBlock){s.setNonlocalReturn(!0);let l=t.parentSlots.get("").value;for(;l.isBlockMethod;)l=l.parentSlots.get("").value;s.nonlocalReturnContext=l}return s}}}verifySyntax(){for(let t of this.expressions)t.verifySyntax()}setHasCaret(t){this.hasCaret=t}setContainedInBlock(t){this.containedInBlock=t}},V=class extends h{receiver;constructor(t){super(),this.receiver=t}toString(){return`ResendNode: '${this.receiver}'`}interpret(t){}},B=class extends h{expression;message;constructor(t,e){super(),this.expression=t,this.message=e}toString(){return`UnaryMessage: (expression=${U(this.expression)} message='${this.message}')`}interpret(t){if(this.expression){if(this.expression instanceof V)return this.expression.receiver==="resend"?t.undirectedResend(this.message):t.directedResend(this.expression.receiver,this.message);let e=this.expression.interpret(t);return e.nonlocalReturn?e:e.passUnaryMessage(this.message)}if(t.slots.has(this.message)||t.parentSlots.has(this.message)||t.argSlots.has(this.message))return t.passUnaryMessage(this.message);if(t.parentSlots.has("self")&&!t.isBlockMethod)return t.parentSlots.get("self").value.passUnaryMessage(this.message);if(t.parentSlots.has("")){let e=t.parentSlots.get("").value;if(e.slots.has(this.message)||e.parentSlots.has(this.message)||e.argSlots.has(this.message))return e.passUnaryMessage(this.message);let i=t;for(;!i.parentSlots.get("").value.parentSlots.has("self");)if(i=i.parentSlots.get("").value,i.parentSlots.has("")){let s=i.parentSlots.get("").value;if(s.slots.has(this.message)||s.parentSlots.has(this.message)||s.argSlots.has(this.message))return s.passUnaryMessage(this.message)}return i.parentSlots.get("").value.parentSlots.get("self").value.passUnaryMessage(this.message)}throw new f(c(n.LOOKUP_ERROR_NO_SLOT,this.message))}verifySyntax(){this.expression&&this.expression.verifySyntax()}},P=class extends h{expression;message;argExpression;constructor(t,e,i){super(),this.expression=t,this.message=e,this.argExpression=i}toString(){return`BinaryMessage: (expression=${U(this.expression)} message='${this.message}' arg_expression='${this.argExpression}')`}interpret(t){let e=this.argExpression.interpret(t);if(this.expression){if(this.expression instanceof V)return this.expression.receiver==="resend"?t.undirectedResend(this.message,[e]):t.directedResend(this.expression.receiver,this.message,[e]);let i=this.expression.interpret(t);return i.nonlocalReturn?i:e.nonlocalReturn?e:i.passBinaryMessage(this.message,e)}if(e.nonlocalReturn)return e;if(t.slots.has(this.message)||t.parentSlots.has(this.message)||t.argSlots.has(this.message))return t.passBinaryMessage(this.message,e);if(t.parentSlots.has("self")&&!t.isBlockMethod)return t.parentSlots.get("self").value.passBinaryMessage(this.message,e);if(t.parentSlots.has("")){let i=t.parentSlots.get("").value;if(i.slots.has(this.message)||i.parentSlots.has(this.message)||i.argSlots.has(this.message))return i.passBinaryMessage(this.message,e);let s=t;for(;!s.parentSlots.get("").value.parentSlots.has("self");)if(s=s.parentSlots.get("").value,s.parentSlots.has("")){let l=s.parentSlots.get("").value;if(l.slots.has(this.message)||l.parentSlots.has(this.message)||l.argSlots.has(this.message))return l.passBinaryMessage(this.message,e)}return s.parentSlots.get("").value.parentSlots.get("self").value.passBinaryMessage(this.message,e)}throw new f(c(n.LOOKUP_ERROR_NO_SLOT,this.message))}verifySyntax(){this.expression&&this.expression.verifySyntax(),this.argExpression.verifySyntax()}},H=class extends h{message;expression;keywordList;valueList;constructor(t,e,i){super(),this.message=e.join(""),this.expression=t,this.keywordList=e,this.valueList=i}toString(){return`KeywordMessage: (expression=${U(this.expression)} keyword_list=${Wt(this.keywordList)} value_list=${It(this.valueList)})`}interpret(t){let e;if(this.expression&&!(this.expression instanceof V)&&(e=this.expression.interpret(t),e.nonlocalReturn))return e;let i=[];for(let s=0;s<this.keywordList.length;s++){let l=this.valueList[s].interpret(t);if(l.nonlocalReturn)return l;i.push(l)}if(this.expression)return this.expression instanceof V?this.expression.receiver==="resend"?t.undirectedResend(this.message,i):t.directedResend(this.expression.receiver,this.message,i):e.passKeywordMessage(this.message,i);if(t.slots.has(this.message)||t.parentSlots.has(this.message)||t.argSlots.has(this.message))return t.passKeywordMessage(this.message,i);if(t.parentSlots.has("self")&&!t.isBlockMethod)return t.parentSlots.get("self").value.passKeywordMessage(this.message,i);if(t.parentSlots.has("")){let s=t.parentSlots.get("").value;if(s.slots.has(this.message)||s.parentSlots.has(this.message)||s.argSlots.has(this.message))return s.passKeywordMessage(this.message,i);let l=t;for(;!l.parentSlots.get("").value.parentSlots.has("self");)if(l=l.parentSlots.get("").value,l.parentSlots.has("")){let r=l.parentSlots.get("").value;if(r.slots.has(this.message)||r.parentSlots.has(this.message)||r.argSlots.has(this.message))return r.passKeywordMessage(this.message,i)}return l.parentSlots.get("").value.parentSlots.get("self").value.passKeywordMessage(this.message,i)}throw new f(c(n.LOOKUP_ERROR_NO_SLOT,this.message))}verifySyntax(){this.expression&&this.expression.verifySyntax();for(let t of this.valueList)t.verifySyntax()}},et=class extends h{value;constructor(t){super(),this.value=t}toString(){return`Integer: ('${String(this.value)}')`}interpret(t){return new b(this.value)}verifySyntax(){let t=String(this.value),e=t.search(/[rR]/);if(e<0){this.value=Number.parseInt(t,10);return}let i=t.slice(0,e),s=t.slice(e+1),l=Math.abs(Number.parseInt(i,10));if(l<2||l>36)throw new I(n.INVALID_BASE);if(l<=10){for(let a of s)if(a.charCodeAt(0)>=48+l)throw new I(c(n.INVALID_DIGIT,a,l))}else for(let a of s){let p=a.charCodeAt(0);if(!(p<58||p>=65&&p<65+l-10||p>=97&&p<97+l-10))throw new I(c(n.INVALID_DIGIT,a,l))}let r=i.startsWith("-")?"-"+s:s;this.value=Number.parseInt(r,l)}},it=class extends h{value;constructor(t){super(),this.value=t}toString(){return`Real: ('${xt(Number(this.value))}')`}interpret(t){return new y(this.value)}verifySyntax(){this.value=Number(this.value)}},D=class extends h{value;constructor(t){super(),this.value=t}toString(){return`String: ('${this.value}')`}interpret(t){return new m(this.value)}},Z=class o extends h{annotation;slotList;constructor(t,e){super(),this.annotation=t.value,this.slotList=e}interpret(){throw new Error("AnnotatedList is flattened before interpretation")}getSlots(t){t.push(this.annotation);let e=[];for(let i of this.slotList)i instanceof o?e.push(...i.getSlots([...t])):(i.annotations=[...t],e.push(i));return e}},A=class extends h{objectAnnotation;slotList;code;codeString;blockNode;allowableArgumentSlotCount=0;constructor(t=null,e=null,i=null,s=null,l=!1){super();let r=[];if(t)for(let a of t)a instanceof Z?r.push(...a.getSlots([])):r.push(a);this.objectAnnotation=i?i.value:null,this.slotList=r,this.code=e,this.codeString=s,this.blockNode=l}toString(){return`RegularObject: (annotation='${this.objectAnnotation}' slot-list=${It(this.slotList)} code={${this.code?this.code.toString():"None"}})`}interpret(t){let e=new Map,i=new Map,s=new Map;for(let l of this.slotList){let r=l.interpret(t),a=l;if(l instanceof R?i.set(a.name,r):l instanceof q?s.set(a.name,r):e.set(a.name,r),(l instanceof q||l instanceof Q)&&(a.operator==="<-"||a.operator===null||a.operator===void 0)){let p=`${a.name}:`,T="arg",w=new Map;w.set(T,new d(T));let Oo=new H(null,["_Assignment:","Value:"],[new D(a.name),new B(null,T)]),_o=`| | _Assignment: '${a.name}' Value: ${T}`;e.set(p,new d(p,new g({argSlots:w,code:Oo,codeString:_o}),!1,[p]))}}return this.blockNode?this.interpretBlockNode(t,e,i,s):new g({slots:e,argSlots:i,parentSlots:s,code:this.code,annotation:this.objectAnnotation,codeString:this.codeString})}interpretBlockNode(t,e,i,s){let l=new Map,r=new Map;r.set("l ",new d("l ",t.declaredCtx,!0)),s.set("",new d("",t,!0));try{let a=M.getLobby().slots.get("traits").value.passUnaryMessage("block");l.set("parent",new d("parent",a))}catch{}if(i.size===0){let a=new g({slots:e,argSlots:i,parentSlots:s,code:this.code,codeString:this.codeString});a.isBlockMethod=!0,r.set("value",new d("value",a,!0))}else{let a="value:"+"With:".repeat(i.size-1),p=new g({slots:e,argSlots:i,parentSlots:s,code:this.code,codeString:this.codeString});p.isBlockMethod=!0,r.set(a,new d(a,p,!0,["value:",...Array(i.size-1).fill("With:")]))}return new g({slots:r,parentSlots:l})}setAllowableArgumentSlotCount(t){this.allowableArgumentSlotCount=t}verifySyntax(){this.code&&this.code.verifySyntax();for(let e of this.slotList)e.verifySyntax();let t=this.slotList.filter(e=>e instanceof R).length;if(t!==this.allowableArgumentSlotCount)throw new I(n.INVALID_NUMBER_ARG_SLOTS);if(t!==0&&this.code===null)throw new I(n.EMPTY_OBJECT_WITH_ARG)}},z=class extends h{slotList;code;codeString;constructor(t=null,e=null,i=null){super(),this.slotList=t??[],this.code=e??new E([new A]),this.codeString=`[${i??""}]`,e instanceof E&&e.setContainedInBlock(!0)}toString(){return`BlockObject: (slot-list=${It(this.slotList)} code={${this.code.toString()}})`}interpret(t){return new A(this.slotList,this.code,null,this.codeString,!0).interpret(t)}verifySyntax(){for(let t of this.slotList)t.verifySyntax();this.code.verifySyntax()}},Q=class extends h{name;operator;expression;annotations;constructor(t,e=null,i=null,s=[]){super(),this.name=t,this.operator=e,this.expression=i,this.annotations=[...s]}toString(){return`DataSlot: (name='${this.name}' operator='${U(this.operator)}' expression='${U(this.expression)}' annotation='${this.annotations.join("-")}')`}interpret(t){if(!this.expression){let e;try{e=M.getLobby().parentSlots.get("globals").value.passUnaryMessage("nil")}catch{}return new d(this.name,e,!1,void 0,this.annotations)}return new d(this.name,this.expression.interpret(t),this.operator==="=",void 0,this.annotations)}verifySyntax(){this.expression&&this.expression.verifySyntax()}},q=class extends h{name;operator;expression;annotations;constructor(t,e=null,i=null,s=[]){super(),this.name=t,this.operator=e,this.expression=i,this.annotations=[...s]}toString(){return`ParentSlot: (name='${this.name}' operator='${U(this.operator)}' expression='${U(this.expression)}' annotation='${this.annotations.join("-")}')`}interpret(t){return this.expression?new d(this.name,this.expression.interpret(t),this.operator==="=",void 0,this.annotations):new d(this.name)}verifySyntax(){this.expression&&this.expression.verifySyntax()}},st=class extends h{name;expression;annotations;constructor(t,e,i,s=[]){super(),this.name=t,this.annotations=[...s],i&&e.slotList.push(new R(i)),this.expression=e}toString(){return`BinarySlot: (name='${this.name}' expression='${this.expression}' annotation='${this.annotations.join("-")}')`}interpret(t){return new d(this.name,this.expression.interpret(t),!0,void 0,this.annotations)}verifySyntax(){this.expression.setAllowableArgumentSlotCount(1),this.expression.verifySyntax()}},lt=class extends h{annotations;argList;name;object;keywordList;constructor(t,e,i=[],s=[]){super(),this.annotations=[...s],this.argList=[...i],this.name=t.join(""),e.slotList.push(...i.map(l=>new R(l))),this.object=e,this.keywordList=[...t]}toString(){return`KeywordSlot: (keyword_list=${Wt(this.keywordList)} object=${this.object} annotation='${this.annotations.join("-")}')`}interpret(t){return new d(this.name,this.object.interpret(t),!0,this.keywordList,this.annotations)}verifySyntax(){let t=new Set;for(let e of this.argList){if(t.has(e))throw new I(c(n.SLOT_ALREADY_DEFINED,e));t.add(e)}this.object.setAllowableArgumentSlotCount(this.keywordList.length),this.object.verifySyntax()}},R=class extends h{annotations;name;constructor(t,e=[]){super(),this.annotations=[...e],this.name=t}toString(){return`ArgumentSlot: (name='${this.name}' annotation='${this.annotations.join("-")}')`}interpret(t){return new d(this.name,void 0,!1,void 0,this.annotations)}};function wt(o){if(o instanceof A&&o.code&&o.code instanceof E){let t=o.code.expressions;if(t.length!==1)throw new I(n.MULTIPLE_EXPRESSIONS_IN_SUB_EXPRESSION);return t[0]}return o}function xt(o){return o===1/0?"inf":o===-1/0?"-inf":Number.isNaN(o)?"nan":Number.isInteger(o)?o.toFixed(1):String(o)}var Wo="!@#$%&*+~\\/?>,;\\\\",rt=Wo+"=|-^<",Tt=class{source;index=0;tokens=[];constructor(t){this.source=t}tokenize(){for(;this.index<this.source.length;){let t=this.source[this.index];if(t===" "||t==="	"||t===`
`||t==="\r"){this.index+=1;continue}if(t==='"'){let s=this.source.indexOf('"',this.index+1);if(s<0)throw this.syntaxError(t);this.index=s+1;continue}if(t==="'"){this.readString();continue}if(t==="("){this.single("LPAREN");continue}if(t===")"){this.single("RPAREN");continue}if(t==="["){this.single("LBRAC");continue}if(t==="]"){this.single("RBRAC");continue}if(t==="{"){this.single("LCBRAC");continue}if(t==="}"){this.single("RCBRAC");continue}if(t==="|"){rt.includes(this.source[this.index+1]??"")?this.readOperator():this.single("PIPE");continue}if(t==="."){this.single("PERIOD");continue}if(t==="^"){rt.includes(this.source[this.index+1]??"")?this.readOperator():this.single("CARET");continue}if(t===":"){this.single("COLON");continue}if(t==="<"&&this.source[this.index+1]==="-"&&!rt.includes(this.source[this.index+2]??"")){let s={type:"LARROW",value:"<-",start:this.index,end:this.index+2};this.tokens.push(s),this.index+=2;continue}let e=this.source.slice(this.index),i=/^-?\d+[rR][\da-zA-Z]+/.exec(e);if(i){this.pushToken("INTEGER_WITH_BASE",i[0]);continue}if(i=/^-?\d+(?:\.\d+)?[eE][+-]?\d+/.exec(e),i){this.pushToken("FLOAT",i[0]);continue}if(i=/^-?\d+\.\d+/.exec(e),i){this.pushToken("DECIMAL",i[0]);continue}if(i=/^-?\d+/.exec(e),i){this.pushToken("INTEGER",i[0]);continue}if(i=/^[a-z_][a-zA-Z0-9_]*\.[a-z_][a-zA-Z0-9_]*:/.exec(e),i){let[s,l]=i[0].split(".");this.tokens.push({type:"RESEND_KEYWORD",value:[s,l],start:this.index,end:this.index+i[0].length}),this.index+=i[0].length;continue}if(i=/^[a-z_][a-zA-Z0-9_]*\.[a-z_][a-zA-Z0-9_]*/.exec(e),i){let[s,l]=i[0].split(".");this.tokens.push({type:"RESEND_UNARY",value:[s,l],start:this.index,end:this.index+i[0].length}),this.index+=i[0].length;continue}if(i=/^[a-z_][a-zA-Z0-9_]*\.[!@#$%^&*\-+=~/?<>,;|\\]+/.exec(e),i){let s=i[0].indexOf(".");this.tokens.push({type:"RESEND_BINARY",value:[i[0].slice(0,s),i[0].slice(s+1)],start:this.index,end:this.index+i[0].length}),this.index+=i[0].length;continue}if(i=/^[a-z_][a-zA-Z0-9_]*\*/.exec(e),i){this.pushToken("PARENT_NAME",i[0]);continue}if(i=/^[a-z_][a-zA-Z0-9_]*:/.exec(e),i){this.pushToken("SMALL_KEYWORD",i[0]);continue}if(i=/^[A-Z][a-zA-Z0-9_]*:/.exec(e),i){this.pushToken("CAP_KEYWORD",i[0]);continue}if(i=/^[a-z_][a-zA-Z0-9_]*/.exec(e),i){this.pushToken("IDENTIFIER",i[0]);continue}if(rt.includes(t)){this.readOperator();continue}throw this.syntaxError(t)}return this.tokens.push({type:"EOF",value:null,start:this.index,end:this.index}),this.tokens}single(t){this.tokens.push({type:t,value:this.source[this.index],start:this.index,end:this.index+1}),this.index+=1}pushToken(t,e){this.tokens.push({type:t,value:e,start:this.index,end:this.index+e.length}),this.index+=e.length}readOperator(){let t=this.index,e=this.index;for(;e<this.source.length&&rt.includes(this.source[e]);)e+=1;let i=this.source.slice(t,e),s;i==="<-"?s="LARROW":i==="="?s="EQUAL":i==="|"?s="PIPE":i==="^"?s="CARET":s="OPERATOR",this.tokens.push({type:s,value:i,start:t,end:t+i.length}),this.index=t+i.length}readString(){let t=this.index;this.index+=1;let e="",i=!1;for(;this.index<this.source.length;){let s=this.source[this.index];if(s==="'"){this.index+=1,i=!0;break}if(s==="\\"){let l=this.source[this.index+1];if(l===void 0)throw this.syntaxError("\\");if(l==="d"||l==="o"){let r=this.source.slice(this.index+2,this.index+5);if(!/^\d{3}$/.test(r))throw this.syntaxError(s);this.index+=5,e+=this.decodeEscape(l+r);continue}if(l==="x"){let r=this.source.slice(this.index+2,this.index+4);if(!/^[0-9a-fA-F]{2}$/.test(r))throw this.syntaxError(s);this.index+=4,e+=this.decodeEscape(l+r);continue}if(`tbnfrva0\\'"?`.includes(l)){this.index+=2,e+=this.decodeEscape(l);continue}throw this.syntaxError(l)}e+=s,this.index+=1}if(!i)throw this.syntaxError("'");this.tokens.push({type:"STRING",value:e,start:t,end:this.index})}decodeEscape(t){let e=t[0];if(e==="d"){let s=Number.parseInt(t.slice(1),10);if(s>255)throw new I(c(n.INVALID_ESCAPE_CHARACTER,"\\"+t));return String.fromCharCode(s)}if(e==="o"){let s=Number.parseInt(t.slice(1),8);if(s>255)throw new I(c(n.INVALID_ESCAPE_CHARACTER,"\\"+t));return String.fromCharCode(s)}return e==="x"?String.fromCharCode(Number.parseInt(t.slice(1),16)):{t:"	",b:"\b",n:`
`,f:"\f",r:"\r",v:"\v",a:"\x07",0:"\0","\\":"\\","'":"'",'"':'"',"?":"?"}[e]??e}syntaxError(t){return new I(c(n.SYNTAX_ERROR_AT_TOKEN,t===null?"None":t))}},N=class{tokens=[];index=0;source="";parse(t){this.source=t,this.tokens=new Tt(t).tokenize(),this.index=0;let e=this.parseCode(new Set(["EOF"]));if(this.peek().type!=="EOF")throw this.errorAt(this.peek());return e.verifySyntax(),e}peek(t=0){return this.tokens[Math.min(this.index+t,this.tokens.length-1)]}advance(){let t=this.peek();return this.index+=1,t}expect(t){let e=this.peek();if(e.type!==t)throw this.errorAt(e);return this.index+=1,e}errorAt(t){let e=t.type==="EOF"?null:t.value;return new I(c(n.SYNTAX_ERROR_AT_TOKEN,e===null?"None":e))}parseCode(t){let e=[],i=!1;for(;;){if(this.peek().type==="CARET"&&(i=!0,this.advance()),t.has(this.peek().type)||this.peek().type==="EOF"){if(e.length===0)throw this.errorAt(this.peek());break}let l=this.parseExpression();if(e.push(wt(l)),this.peek().type==="PERIOD"){if(this.advance(),t.has(this.peek().type)||this.peek().type==="EOF")break;continue}break}let s=new E(e);return s.setHasCaret(i),s}parseExpression(){let t=this.parseUnary();for(t=this.parseOperatorChain(t);this.peek().type==="EQUAL"||this.peek().type==="LARROW";){let e=this.advance().value,i=this.parseUnary();i=this.parseOperatorChain(i),t=new P(t,e,i)}for(;this.peek().type==="SMALL_KEYWORD";)t=this.parseKeywordMessage(t);return t}parseOperatorChain(t){let e=t;for(;this.peek().type==="OPERATOR";){let i=this.advance().value,s=this.parseUnary();e=new P(e,i,s)}return e}parseUnary(){let t=this.parsePrimary();for(;this.peek().type==="IDENTIFIER";)t=new B(t,this.advance().value);return t}parsePrimary(){let t=this.peek();switch(t.type){case"INTEGER":case"INTEGER_WITH_BASE":return this.advance(),new et(t.value);case"DECIMAL":case"FLOAT":return this.advance(),new it(t.value);case"STRING":return this.advance(),new D(t.value);case"LPAREN":return this.parseParenthesized();case"LBRAC":return this.parseBlock();case"SMALL_KEYWORD":return this.parseKeywordMessage(null);case"RESEND_UNARY":return this.advance(),new B(new V(t.value[0]),t.value[1]);case"RESEND_BINARY":return this.advance(),new P(new V(t.value[0]),t.value[1],this.parseUnary());case"RESEND_KEYWORD":return this.advance(),this.parseResendKeyword(t.value[0],t.value[1]);case"OPERATOR":case"EQUAL":case"LARROW":return this.advance(),new P(null,t.value,this.parseUnary());case"IDENTIFIER":return this.advance(),new B(null,t.value);default:throw this.errorAt(t)}}parseKeywordMessage(t){let e=[],i=[],s=this.expect("SMALL_KEYWORD");for(e.push(s.value),i.push(this.parseExpression());this.peek().type==="CAP_KEYWORD";)e.push(this.advance().value),i.push(this.parseExpression());return new H(t,e,i)}parseResendKeyword(t,e){let i=[e],s=[this.parseExpression()];for(;this.peek().type==="CAP_KEYWORD";)i.push(this.advance().value),s.push(this.parseExpression());return new H(new V(t),i,s)}parseParenthesized(){if(this.expect("LPAREN"),this.peek().type==="RPAREN")return this.advance(),new A;if(this.peek().type==="PIPE")return this.parseObjectAfterPipe();let t=this.parseExpression();return this.expect("RPAREN"),t}parseObjectAfterPipe(){let t=this.peek().start;this.expect("PIPE");let e=null;if(this.peek().type==="LCBRAC"&&this.peek(1).type==="RCBRAC"&&this.peek(2).type==="EQUAL"){this.advance(),this.advance(),this.advance();let p=this.expect("STRING");e=new D(p.value),this.peek().type==="PERIOD"&&this.advance()}let i=this.parseSlotList("PIPE");if(this.expect("PIPE"),this.peek().type==="RPAREN")return this.advance(),new A(i,null,e);let s=this.peek().start,l=this.parseCode(new Set(["RPAREN"])),r=this.expect("RPAREN"),a=this.source.slice(t,r.start);return new A(i,l,e,a)}parseSlotList(t){let e=[];for(;this.peek().type!==t;){if(this.peek().type==="EOF")throw this.errorAt(this.peek());if(this.peek().type==="LCBRAC"){e.push(this.parseAnnotatedList()),this.peek().type==="PERIOD"&&this.advance();continue}if(e.push(this.parseSlot()),this.peek().type==="PERIOD"){this.advance();continue}if(!(this.peek().type===t||this.peek().type==="LCBRAC"))throw this.errorAt(this.peek())}return e}parseAnnotatedList(){this.expect("LCBRAC");let t=new D(this.expect("STRING").value),e=this.parseSlotList("RCBRAC");return this.expect("RCBRAC"),new Z(t,e)}parseSlot(){let t=this.peek();if(t.type==="COLON")return this.advance(),new R(this.expect("IDENTIFIER").value);if(t.type==="OPERATOR"||t.type==="LARROW"||t.type==="EQUAL"){this.advance();let e;this.peek().type==="IDENTIFIER"&&this.peek(1).type==="EQUAL"&&(e=this.advance().value),this.expect("EQUAL");let i=this.parseRegularObject();return new st(t.value,i,e)}if(t.type==="SMALL_KEYWORD"){this.advance();let e=[t.value],i=[];for(;this.peek().type==="IDENTIFIER"||this.peek().type==="CAP_KEYWORD";)this.peek().type==="IDENTIFIER"?i.push(this.advance().value):e.push(this.advance().value);this.expect("EQUAL");let s=this.parseRegularObject();return new lt(e,s,i)}if(t.type==="IDENTIFIER"||t.type==="PARENT_NAME"){this.advance();let e=t.type==="PARENT_NAME",i=e?t.value.slice(0,-1):t.value,s=null,l=null;return(this.peek().type==="LARROW"||this.peek().type==="EQUAL")&&(s=this.advance().value,l=this.parseExpression()),e?new q(i,s,l):new Q(i,s,l)}throw this.errorAt(t)}parseRegularObject(){if(this.expect("LPAREN"),this.peek().type==="RPAREN")return this.advance(),new A;if(this.peek().type==="PIPE")return this.parseObjectAfterPipe();throw this.errorAt(this.peek())}parseBlock(){let t=this.expect("LBRAC").end;if(this.peek().type==="RBRAC")return this.advance(),new z;if(this.peek().type==="PIPE"){this.advance();let s=this.parseSlotList("PIPE");if(this.expect("PIPE"),this.peek().type==="RBRAC")return this.advance(),new z(s);let l=this.parseCode(new Set(["RBRAC"])),r=this.expect("RBRAC");return new z(s,l,this.source.slice(t,r.start))}let e=this.parseCode(new Set(["RBRAC"])),i=this.expect("RBRAC");return new z(null,e,this.source.slice(t,i.start))}};var kt=null,Vt=null;function jt(o,t){kt=o,Vt=t}function K(o){if(!kt)throw new Error("Self parser is not initialized");return kt(o)}function J(o){if(!Vt)throw new Error("Self interpreter is not initialized");return Vt(o)}var Ut=` '30.17.0'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: FollowSlot'\r
        \r
         block = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'block' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'block' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules block.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'block' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'block' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'block' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'block' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: InitializeToExpression: (\\'30.17.0\\')\\x7fVisibility: public'\r
        \r
         revision <- '30.17.0'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'block' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- 'blockTests\r
'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: system\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         block = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'block' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits block.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         allTimes = ( |\r
            | \r
            timingResults copy runBlock: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: report an error if I evaluate to false\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         assert = ( |\r
            | \r
            assert: '').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: report an error if I evaluate to false\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         assert: message = ( |\r
            | \r
            value ifFalse: [ | vmm |\r
                vmm: (reflect: self) valueSlot contents.\r
                error: \r
                'assertion failed: ',\r
                message,\r
                (message isEmpty ifTrue: '' False: ': '), \r
                vmm file, ': ', vmm line printString, ' ',\r
                '[ ', vmm source, ' ] ' .\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: VM measurements\\x7fComment: turn VM Compiler profiling on during the block\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         compilerProfile = ( |\r
             r.\r
            | \r
            compilerProfiling on.\r
            r: value.\r
            compilerProfiling off.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: VM measurements\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         countLookupMisses = ( |\r
             a <- 0.\r
             b <- 0.\r
             c <- 0.\r
             r.\r
            | \r
              a: _NumberOfFastLookupMisses.\r
              b: _NumberOfICMisses.\r
              c: _NumberOfMegamorphicPICMisses.\r
              r: value.\r
              ('Misses with fast lookup cache function:', (\r
                _NumberOfFastLookupMisses - a) printString ) printLine.\r
              ('Number of inline cache misses:', (\r
                _NumberOfICMisses - b) printString ) printLine.\r
              ('Number of PIC misses because of megamorphism:', (\r
                _NumberOfMegamorphicPICMisses - c) printString ) printLine.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: VM measurements\\x7fComment: count sends during exeuction of receiver and display results\r
for meaningful results, code must have been compiled with\r
_GenerateCountCode: true\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         countSends = ( |\r
             count.\r
             cs.\r
             r.\r
            | \r
            count: callCount copyCurrent.\r
            "call _CountSends prim directly to make result more accurate"\r
            cs: _CountSends: true.    \r
            r: value.\r
            _CountSends: false.\r
            count: callCount copyCurrent - count.\r
            count callPrintString print.\r
            count missPrintString print.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fComment: elapsed cpu time (msec)\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cpuTime = ( |\r
             t.\r
            | \r
            t: times cpu.\r
            value.\r
            times cpu - t).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: if the block\\'s argument is evaluated, exit the block, returning nil\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         exit = ( |\r
            | value: [ ^ nil ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: same as exit, except return a value\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         exitValue = ( |\r
            | value: [ | :x | ^ x ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: feedbackMediation\\x7fComment: receiver block takes one argument, which when evaluated aborts\r
         the feedback mediation\\x7fModuleInfo: Module: block InitialContents: FollowSlot'\r
        \r
         feedbackMediateCPU: frac Increase: iblock Decrease: dblock ResetEvery: t = ( |\r
            | \r
            process this startTiming.\r
            value: [ process this stopTiming. ^ self ].\r
            process this cpuUse\r
              compare: frac IfLess: iblock Equal: [] Greater: dblock.\r
            process this stopTiming.\r
            process this totalTime > t ifTrue: [ process this resetTiming ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatProfile = ( |\r
            | \r
            p: getProfile.\r
            p printFlat.\r
            p reset.       \r
            p blockResult).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: The obvious implementation of fork, namely:\r
  (message copy receiver: self Selector: \\'value\\') fork resume\r
is not provided, because Self 4.0 does not support non-LIFO blocks.\r
This means that if you were to use this method, the resulting process\r
might die at some later time when it tried to access a variable in\r
the enclosing method (or an enclosing block), if that method had\r
returned.\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         fork = ( |\r
            | \r
            error: 'fork on blocks not supported in Self because non-LIFO block do not work.\r
            Use fork in traits message instead.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: VM measurements\\x7fComment: low-level profile for VM debugging\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         fprof = ( |\r
             count1.\r
             count2.\r
             r.\r
             t.\r
            | \r
            profiling methodCalls counting\r
                ifTrue: [ count1: callCount copyCurrent ].\r
            flatProfiling reset.\r
            flatProfiling on.\r
            t: times cpu.\r
            r: value.\r
            t: times cpu - t.\r
            flatProfiling off.\r
            profiling methodCalls counting\r
                ifTrue: [ count2: callCount copyCurrent ].\r
            ('\\nTotal CPU time: ', (t / 1000.0) printString, 's\\n') print.\r
            flatProfiling print: 20.\r
            profiling methodCalls counting ifTrue: [ | count |\r
                count: count2 - count1.\r
                count callPrintString printLine. ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the receiver (a block) forever\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         loop = ( |\r
            | value. _Restart).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: infinite loop with restart block\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         loopContinue = ( |\r
            | \r
            [\r
              [ | :exit |\r
                value: exit\r
              ] exit\r
            ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the block until value is sent to\r
	 its argument; then exit and return nil\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         loopExit = ( |\r
            | [ value: [ ^ nil ] ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: same as loopExit, \r
plus a second arg block that causes the loop body to restart\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         loopExitContinue = ( |\r
            | \r
            [ [ | :exit | \r
                value: [ ^ nil ] With: exit\r
              ] exit\r
            ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: same as loopExit, except return a value\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         loopExitValue = ( |\r
            | [ value: [ | :x | ^ x ] ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: same as loopExitContinue, except return a value\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         loopExitValueContinue = ( |\r
            | \r
            [ [ | :exit | \r
                value: [ | :x | ^ x ] With: exit\r
              ] exit\r
            ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fCategory: unwind protect\\x7fComment: invoke protectBlock if receiver block nlr\\'s\r
\r
 Dec/04:\r
if receiver block returns V, onNonLocalReturn\r
returns the result of [protectBlock value: V].\r
-- Ausch\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         onNonLocalReturn: protectBlock = ( |\r
            | \r
            onNonLocalReturn: protectBlock IfFail: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fCategory: unwind protect\\x7fComment: invoke protectBlock if receiver block nlr\\'s\r
\r
 Dec/04:\r
if receiver block returns V, onNonLocalReturn\r
returns the result of [protectBlock value: V].\r
-- Ausch\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         onNonLocalReturn: protectBlock IfFail: fb = ( |\r
            | \r
            _OnNonLocalReturn: protectBlock IfFail: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fCategory: unwind protect\\x7fComment: always invoke cleanUpBlock after running receiver block;\r
return result of receiver block as result of onReturn\r
Dec/04: This behaviour is unexpectedly different from \r
that of \\"onNonLocalReturn:\\". We are leaving it unchanged\r
for the sake of compatibility. -- Ausch\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         onReturn: cleanUpBlock = ( |\r
            | \r
            onReturn: cleanUpBlock IfFail: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fCategory: unwind protect\\x7fComment: always invoke cleanUpBlock after running receiver block;\r
return result of receiver block as result of onReturn\r
Dec/04: Behaviour is unexpectedly different from \r
that of \\"onNonLocalReturn:IfFail:\\". We are leaving it unchanged\r
for the sake of compatibility. -- Ausch\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         onReturn: cleanUpBlock IfFail: fb = ( |\r
             r.\r
            | \r
            r: onNonLocalReturn: [|:v| cleanUpBlock value: v. v] \r
                         IfFail: [|:e| ^ fb value: e].\r
            cleanUpBlock value: r.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: VM measurements\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         oprof = ( |\r
            | oprof: 0.02).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: VM measurements\\x7fComment: low-level -- for VM debugging only; use profile instead\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         oprof: cutoff = ( |\r
             r.\r
             t.\r
            | \r
            profiling reset.\r
            profiling on.\r
            t: times cpu.\r
            r: value.\r
            t: times cpu - t.\r
            profiling off.\r
            ('\\nTotal CPU time: ', (t / 1000.0) printString, 's\\n') print.\r
            profiling print: cutoff.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         profile = ( |\r
            | \r
            profile: 0.2).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fComment: profile execution of this block using the source level profiler\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         profile: cutoff = ( |\r
             p.\r
            | \r
            p: getProfile.\r
            p printCutoff: cutoff.\r
            p reset.\r
            p blockResult).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fComment: elapsed real time (msec)\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         realTime = ( |\r
             t.\r
            | \r
            t: times real.\r
            value.\r
            times real - t).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fComment: elapsed system time (msec)\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         systemTime = ( |\r
             t.\r
            | \r
            t: times system.\r
            value.\r
            times system - t).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         time = ( |\r
            | cpuTime).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         timingResults = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'block' -> 'timingResults' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits block timingResults.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> 'timingResults' -> () From: ( | {\r
         'Category: times\\x7fModuleInfo: Module: block InitialContents: InitializeToExpression: (0)\\x7fVisibility: public'\r
        \r
         cpuTime <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> 'timingResults' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> 'timingResults' -> () From: ( | {\r
         'Category: times\\x7fModuleInfo: Module: block InitialContents: InitializeToExpression: (0)\\x7fVisibility: public'\r
        \r
         realTime <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> 'timingResults' -> () From: ( | {\r
         'ModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         runBlock: aBlock = ( |\r
            | \r
            userTime: [\r
            systemTime: [\r
            realTime: [\r
            cpuTime: [\r
              aBlock value\r
            ]    cpuTime\r
            ]   realTime\r
            ] systemTime\r
            ]   userTime.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> 'timingResults' -> () From: ( | {\r
         'Category: times\\x7fModuleInfo: Module: block InitialContents: InitializeToExpression: (0)\\x7fVisibility: public'\r
        \r
         systemTime <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> 'timingResults' -> () From: ( | {\r
         'Category: times\\x7fModuleInfo: Module: block InitialContents: InitializeToExpression: (0)\\x7fVisibility: public'\r
        \r
         userTime <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fComment: turn tracing on during the block\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         trace = ( |\r
             r.\r
            | \r
            _Trace: true.\r
            r: value.\r
            _Trace: false.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: testing VM\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         twiceWithInlineCacheFlushingBetween = ( |\r
            | \r
            _Interpret ifTrue: self False: [\r
              value.\r
              _FlushInlineCache.\r
              value\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the receiver and b until b evaluates to false\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         untilFalse: b = ( |\r
            | untilTrue: [ b value not ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the receiver and b until b evaluates to true\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         untilTrue: b = ( | {\r
                 'ModuleInfo: Module: block InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            [ value.  b value ifTrue: [ ^ nil ]. ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fComment: user time (msec) during execution of the block\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         userTime = ( |\r
             t.\r
            | \r
            t: times user.\r
            value.\r
            times user - t).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: error handling\\x7fComment: catches the case that a block was given too few args\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value = ( |\r
            | error: 'block expects more arguments').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: timing\\x7fCategory: VM measurements\\x7fComment: turn VM profiling on during the block\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         vmProfile = ( |\r
             r.\r
            | \r
            vmProfiling on.\r
            r: value.\r
            vmProfiling off.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the receiver until it evaluates to true\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         whileFalse = ( |\r
            | whileFalse: nil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the receiver and b until receiver evaluates to true\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         whileFalse: b = ( |\r
            | \r
            [ value ifTrue: [ ^ nil ].  b value. ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the receiver until it evaluates to false\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         whileTrue = ( |\r
            | whileTrue: nil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: control\\x7fComment: repeat the receiver and b until receiver evaluates to false\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         whileTrue: b = ( |\r
            | [ value ifFalse: [ ^ nil ].  b value. ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: testing VM\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         withCompiler: compiler = ( |\r
             c.\r
             l.\r
             r.\r
            | \r
            c: _Compilers. l: _RecompileLimits.\r
\r
            _Compilers: (vector copySize: 1 FillingWith: compiler)\r
                Limits: vector copy\r
                IfFail: [warning: 'could not set compiler'. ^ value].\r
            r: value.\r
            _Compilers: c Limits: l.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: testing VM\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         withoutLRUSweeps = ( | {\r
                 'ModuleInfo: Module: block InitialContents: FollowSlot'\r
                \r
                 f.\r
                }  {\r
                 'ModuleInfo: Module: block InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            f: _UseLRUInterrupts: false.\r
            r: value.\r
            _UseLRUInterrupts: f.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'block' -> () From: ( | {\r
         'Category: testing VM\\x7fModuleInfo: Module: block InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         withoutPrintingScavenges = ( | {\r
                 'ModuleInfo: Module: block InitialContents: FollowSlot'\r
                \r
                 f.\r
                }  {\r
                 'ModuleInfo: Module: block InitialContents: FollowSlot'\r
                \r
                 f1.\r
                }  {\r
                 'ModuleInfo: Module: block InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            f: _PrintScavenge: false.\r
            f1: _PrintGC: false.\r
            r: value.\r
            _PrintScavenge: f.\r
            _PrintGC: f1.\r
            r).\r
        } | ) \r
\r
\r
\r
 '-- Sub parts'\r
\r
 bootstrap read: 'blockTests' From: 'core'\r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules block postFileIn\r
`;var Ht=` 'Sun-$Revision: 30.8 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'Comment: if b is a block, && skips evaluation of b (short-circuit) and\\x7fModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         && b = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'Comment: xor\\x7fModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ^^ b = ( |\r
            | b value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asInteger = 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         compare: b IfLess: lb Equal: eb Greater: gb = ( |\r
            | b ifFalse: eb True: lb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifTrue: b1 False: b2 = ( |\r
            | \r
            b2 value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         not = bootstrap stub -> 'globals' -> 'true' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: system\\x7fModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         boolean = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'boolean' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits boolean.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'boolean' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | printString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringNeeds = bootstrap stub -> 'globals' -> 'false' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'false' -> () From: ( | {\r
         'Comment: or\\x7fModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         || b = ( |\r
            | b value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot'\r
        \r
         boolean = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'boolean' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'boolean' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules boolean.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot'\r
        \r
         myComment <- 'Init must have already created true and false from systemObjects'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.8 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'Comment: and\\x7fModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         && b = ( |\r
            | b value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'Comment: xor\\x7fModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ^^ b = ( |\r
            | b value not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asInteger = 1.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         compare: b IfLess: lb Equal: eb Greater: gb = ( |\r
            | b ifTrue: eb False: gb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifTrue: b1 False: b2 = ( |\r
            | \r
            b1 value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         not = bootstrap stub -> 'globals' -> 'false' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'boolean' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | printString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringNeeds = bootstrap stub -> 'globals' -> 'true' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'true' -> () From: ( | {\r
         'Comment: if b is a block, || skips evaluation of b (short-circuit) or\\x7fModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         || b = ( |\r
            | true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot'\r
        \r
         = b = ( |\r
            | == b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | identityHash).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifFalse: b = ( |\r
            | ifTrue: nil False: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifFalse: b1 True: b2 = ( |\r
            | ifTrue: b2  False: b1).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifTrue: b = ( |\r
            | ifTrue: b   False: nil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'boolean' -> () From: ( | {\r
         'ModuleInfo: Module: boolean InitialContents: FollowSlot'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'orderedOddball' -> ().\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules boolean postFileIn\r
`;var qt=`globals _AddSlots: (| bootstrap = (). modules = (|init=(|copy = ()|)|)|).\r
globals _AddSlots: (| true = 1 _IntEQ: 1. false = 0 _IntEQ: 1.|).\r
globals _AddSlots: (|raiseError = ()|).\r
\r
globals modules _AddSlots: (|\r
  boolean=(|postFileIn=(| | 'postFileIn')|).\r
  block=(|postFileIn=(| | 'postFileIn')|).\r
  nil=(|postFileIn=(| | 'postFileIn')|).\r
  rootTraits=(|postFileIn=(| | 'postFileIn')|).\r
  collector=(|postFileIn=(| | 'postFileIn')|).\r
  collection=(|postFileIn=(| | 'postFileIn')|).\r
  smallInt=(|postFileIn=(| | 'postFileIn')|).\r
  integer=(|postFileIn=(| | 'postFileIn')|).\r
  integerIteration=(|postFileIn=(| | 'postFileIn')|).\r
  float=(|postFileIn=(| | 'postFileIn')|).\r
  number=(|postFileIn=(| | 'postFileIn')|).\r
  vector=(|postFileIn=(| | 'postFileIn')|).\r
  indexable=(|postFileIn=(| | 'postFileIn')|).\r
  defaultBehavior=(|postFileIn=(| | 'postFileIn')|).\r
  string=(|p* = lobby. postFileIn=(| | 'postFileIn')|).\r
  setAndDictionary=(|postFileIn=(| | 'postFileIn'). parent* = lobby|).\r
  |).\r
\r
traits _AddSlots: (|\r
  block = ().\r
  orderedOddball=(|parent* = lobby. value=(| | self)|).\r
  clonable = (|parent* = lobby|).\r
  vector = ().\r
  byteVector = ().\r
  canonicalString = ().\r
  mutableString = ().\r
  |).\r
\r
bootstrap _AddSlots: (|addSlotsTo: destObj From: object = (| | destObj _AddSlots: object) |).\r
bootstrap _AddSlots: (|remove: slotName From: object = (| | object _RemoveSlot: slotName IfFail: [|:a. :b| object]) |).\r
bootstrap _AddSlots: (|define: destObj ToBe: object = (| | destObj _Define: object) |).\r
bootstrap _AddSlots: (|stub = (|parent* = lobby|)|).\r
bootstrap stub _AddSlots: (| -> n = (| | followThrough: n IfNeedToMakeObject: [|:x| x makeObject] )|).\r
bootstrap stub _AddSlots: (| name <- ''. object <- lobby|).\r
\r
vector _AddSlots: (|parent* = traits vector|).\r
byteVector _AddSlots: (|parent* = traits byteVector|).\r
string _AddSlots: (|parent* = traits canonicalString|).\r
mutableString _AddSlots: (|parent* = traits mutableString|).\r
\r
bootstrap stub _AddSlots: (| followThrough: n IfNeedToMakeObject: b = \r
  (|r| \r
    r: bootstrap stub _Clone.\r
    r name: n.\r
    \r
    n _IsStringIfFalse: [^object].\r
    r object: object _GetSlot: n.\r
    r\r
    )\r
  |).\r
  \r
bootstrap _AddSlots: (| setObjectAnnotationOf: object From: objWAnno = (| | object) |).\r
bootstrap _AddSlots: (| read: name From: dir = (| | 1) |).`;var Kt=` '30.27.1'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: printing\\x7fComment: Used only for collections.\r
See printStringSize:Depth: in traits collection\r
-- dmu\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         printStringSize: s Depth: d = ( |\r
            | printStringSize: s).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
        \r
         collection = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'collection' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'collection' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules collection.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
        \r
         myComment <- 'A minimalist collection subsystem.  dmu 2/90'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: InitializeToExpression: (\\'30.27.1\\')\\x7fVisibility: public'\r
        \r
         revision <- '30.27.1'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collection = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'collection' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits collection.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: concatenating\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         , c = ( |\r
            | \r
            "Returns the concatenation of this collection with c,\r
             a collection like the receiver consisting of all the\r
             elements of the receiver followed by all the elements of\r
             the argument collection. If the argument is an unordered\r
             collection such as a set, its arguments are appended in\r
             enumeration order. If the receiver is unordered, then\r
             the result is also unordered. Consider using & and\r
             flatXXX when concatenating more than 50 collections;\r
             see collector.self for details."\r
\r
            (copyRemoveAll addAll: self) addAll: c).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         < c = ( |\r
            | \r
            == c  ifTrue:  [^ false ].\r
            with: c Do: [|:e1. :e2|  e1 = e2 ifFalse: [^ e1 < e2]].\r
            size < c size).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = c = ( |\r
            | \r
            == c ifTrue:  [^ true ].\r
            c equalsCollection: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         add: v WithKey: k = ( |\r
            | at: k Put: v).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addAll: c = ( |\r
            | c do: [ |:v. :k| add: v WithKey: k ]. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         allSatisfy: b = ( |\r
            | \r
            noneSatisfy: [|:v. :k| (b value: v With: k) not]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         anySatisfy: b = ( |\r
            | \r
            (noneSatisfy: b) not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         areKeysOrdered = bootstrap stub -> 'globals' -> 'false' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asByteVector = ( |\r
            | \r
            byteVector copyContaining: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asList = ( |\r
            | \r
            list copyContaining: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asString = ( |\r
            | \r
            mutableString copyContaining: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asVMByteVector = ( |\r
            | asByteVector).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asVector = ( |\r
            | \r
            vector copyContaining: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ascendingOrder = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'collection' -> 'ascendingOrder' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits collection ascendingOrder.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> 'ascendingOrder' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
        \r
         element: e1 Precedes: e2 = ( |\r
            | e1 < e2).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k = ( |\r
            | at: k\r
            IfAbsent: [ error: k printString, ' is absent']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         buildStringWith: block = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 str.\r
                } \r
            | \r
            "build string element-by-element using a client-supplied\r
             block with args:\r
                1. current element\r
                2. current key\r
                3. collector for string constructed so far"\r
\r
            str: collectionName & leftBracket.\r
            doFirst: [ | :e. :k |\r
                str: str & (block value: e With: k With: str) ]\r
              MiddleLast: [ | :e. :k. |\r
                str: str & separator & (block value: e With: k With: str) ]\r
              IfEmpty: [].\r
            str & rightBracket).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = ( |\r
            | \r
            "Return a name for this type of collection.\r
             In order for storeStringIfFail: to work (used for filing out),\r
             this name needs to be the same as the name of the prototype.\r
             --dmu 4/93.\r
             NB: the constraint may (!) no longer be required, Ole 2/94."\r
            error: 'child should implement ',\r
                   '(see method comment in traits collection)').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         comment1 = ( |\r
            | \r
            'Objects that print should understand the four messages printString,\r
            printStringSize:, printStringDepth:, and printStringSize:Depth:.\r
            Children of traits collection may simply implement \r
            printStringSize:Depth: and inherit reasonable behavior from here.\r
\r
            To get the UI to print an object, its prototype (not traits) should\r
            be annotated with isComplete = true.\r
            See nameSize: in traits mirror to understand how this works.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         comment2 = ( |\r
            | \r
            'Any ordered collection can be copySorted (via heapsort).\r
\r
            The sort methods supplied here return a collection of the same\r
            type as the receiver. If the receiver is an unordered collection\r
            such as a set, the result will also be unordered, which is not\r
            very useful. Typically, one uses "mySet asVector sort" in this\r
            situation.\r
\r
            Note:  Heapsort is known as an "unstable" sort. That is, if you\r
            sorted a collection of addressBookEntry objects first by name,\r
            and then state, the second sort would not preserve the by-name\r
            ordering within each state. For these situations, it is best\r
            to convert the collection into a vector or sequence and sort\r
            that, since indexable collections are sorted using mergeSort,\r
            which is a stable sort.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         compare: c IfLess: lb Equal: eb Greater: gb = ( |\r
            | \r
             == c ifTrue: [ ^ eb value ]. "optimization"\r
            with: c Do: [ |:v1. :v2|\r
                v1 = v2 ifFalse: [ ^ v1 < v2 ifTrue: lb False: gb ].\r
            ].\r
            size compare: c size IfLess: lb Equal: eb Greater: gb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         continued = ' ...}'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyContaining: c = ( |\r
            | copyRemoveAll addAll: c).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyFilteredBy: eb = ( |\r
            | filterBy: eb Into: copyRemoveAll).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyMappedBy: eb = ( |\r
            | copy mapBy: eb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySort = ( |\r
            | \r
            copySortBy: ascendingOrder).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySortBy: cmp = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 result.\r
                } \r
            | \r
            result: copyRemoveAll.\r
            sortedBy: cmp Do: [| :el | result add: el].\r
            result).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySortBySelector: sel = ( |\r
            | \r
            copySortBy: (| sel. element: a Precedes: b = (| | (sel sendTo: a) < (sel sendTo: b)) |) sel: sel).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         countHowMany: testBlock = ( |\r
             r <- 0.\r
            | \r
            "count how many items make testBlock evaluate to true"\r
            do: [|:e. :i| (testBlock value: e With: i) ifTrue: [r: r succ]].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         defaultPrintSize = 400.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         descendantResponsibilities = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'collection' -> 'descendantResponsibilities' -> () From: ( |\r
             {} = 'Comment: The following methods must be implemented by a descendant.\\x7fModuleInfo: Creator: traits collection descendantResponsibilities.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k IfAbsent: b = ( |\r
            | \r
            'Return the value at the given key. Evaluate the block\r
             b if there is no value associated with the given key.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k Put: v = ( |\r
            | 'Insert the given value at the given key.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | 'Return a copy of the receiver.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRemoveAll = ( |\r
            | 'Return an empty copy of the receiver.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         do: b = ( |\r
            | \r
            'Evaluate the given block for each element. The first\r
             argument passed to the block is the key, the second is\r
             the value. If desired, doFirst:MiddleLast:IfEmpty: can\r
             be implemented instead of do:.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         prototype = ( |\r
            | \r
            'Return the prototype for this collection.\r
             This is used for filing out (via storeStringIfFail:)\r
             and for printing out the names of collections.\r
             --dmu 4/93').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         do: b = ( |\r
            | doFirst: b MiddleLast: b IfEmpty: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fComment: Like do: but runs the inBetweenBlk between each pair of elements, \r
passing in previous value, next value, previous key, next key -- Adam, 11/03\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         do: elementBlk SeparatedBy: inBetweenBlk = ( |\r
             prevElement.\r
             prevKey.\r
            | \r
            doFirst:    [ |:e. :k| \r
                          prevElement: e.\r
                          prevKey:     k.\r
                          elementBlk value: e With: k\r
            ]\r
            MiddleLast: [|:v. :k|  inBetweenBlk value: prevElement With: v With: prevKey With: k.\r
                                   elementBlk value: v With: k\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirst: f Middle: m Last: lst = ( |\r
            | \r
            doFirst: f Middle: m Last: lst IfEmpty: [error: 'empty']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirst: f Middle: m Last: lst IfEmpty: e = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 i <- 0.\r
                }  {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 pk.\r
                }  {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 pv.\r
                } \r
            | \r
            do: [|:v. :k|\r
                0 = i ifTrue: [ i: 1 ] False: [\r
                    ( 1 = i ifTrue: [i: 2.  f  ] False: [ m ] )\r
                      value: pv With: pk.\r
                ].\r
                pv: v.  pk: k.\r
            ].\r
            0 = i ifTrue: [^ e value].\r
            (1 = i ifTrue: [f] False: [lst]) value: pv With: pk.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirst: f MiddleLast: ml = ( |\r
            | \r
            doFirst: f Middle: ml Last: ml IfEmpty: []).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirst: f MiddleLast: ml IfEmpty: e = ( |\r
            | \r
            doFirst: f Middle: ml Last: ml IfEmpty: e).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirstLast: fl Middle: m = ( |\r
            | \r
            doFirst: fl Middle: m Last: fl IfEmpty: []).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirstLast: fl Middle: m IfEmpty: e = ( |\r
            | \r
            doFirst: fl Middle: m Last: fl IfEmpty: e).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirstMiddle: fm Last: lst = ( |\r
            | \r
            doFirst: fm Middle: fm Last: lst IfEmpty: []).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirstMiddle: fm Last: lst IfEmpty: e = ( |\r
            | \r
            doFirst: fm Middle: fm Last: lst IfEmpty: e).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         dotProduct: aCollection = ( |\r
             sum <- 0.\r
            | \r
            with: aCollection Do: [|:a. :b| sum: sum + (a * b)].\r
            sum).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         equalsCollection: c = ( |\r
            | \r
            size = c size  ifFalse: [^ false].\r
            with: c Do: [|:e1. :e2|  e1 = e2 ifFalse: [^ false]].\r
            true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         filterBy: eb Into: c = ( |\r
            | \r
            do: [|:v. :k| (eb value: v With: k) ifTrue: [c add: v WithKey: k]].\r
            c).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fComment: Evaluate eb for each element and index.\r
If true is returned, evaluate fb with the element and index,\r
and return the result. If no element returns true,\r
do nothing.\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         findFirst: eb IfPresent: fb = ( |\r
            | \r
            findFirst: eb IfPresent: fb IfAbsent: [^ self]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fComment: Evaluate eb for each element and index.\r
If true is returned, evaluate fb with the element and index,\r
and return the result.  Otherwise, evaluate \`fail\\' and return\r
the result.\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         findFirst: eb IfPresent: fb IfAbsent: fail = ( |\r
            | \r
            do: [|:v. :k|\r
                (eb value: v With: k) ifTrue: [^fb value: v With: k].\r
            ].\r
            fail value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         first = ( |\r
            | \r
            firstIfAbsent: [ error: 'empty collection' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         firstIfAbsent: noneBlk = ( |\r
            | \r
               doFirst: [ | :e | ^ e ]\r
            MiddleLast: [ error: 'should not get here' ]\r
               IfEmpty: [ noneBlk value ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         gather: aBlock = ( |\r
            | \r
            gather: aBlock Into: list copyRemoveAll).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         gather: aBlock Into: aCollection = ( |\r
            | \r
            do: [|:v. :k|  aCollection addAll: aBlock value: v With: k].\r
            aCollection).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         harmonicMean = ( |\r
            | \r
            (copyMappedBy: [|:x| x naturalLog]) mean exp).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 h <- 0.\r
                } \r
            | \r
            do: [|:e| h: h ^^ e hash].\r
            h).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifNone: noneBlock = ( |\r
            | \r
            isEmpty ifTrue: [^ noneBlock].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifNone: noneBlock IfOne: oneBlock IfMany: manyBlock = ( |\r
             soleElement.\r
            | \r
               doFirst: [ |:e| soleElement: e ]\r
            MiddleLast: [ ^ manyBlock value ]\r
               IfEmpty: [ ^ noneBlock value ].\r
            oneBlock value: soleElement).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includes: v = ( |\r
            | \r
            "Subtle, but important: it says v = e, not e = v.\r
             The argument is in control, not the elements!\r
             You can depend on it! -- dmu"\r
            anySatisfy: [|:e| v = e]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: setLikeOperations\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includesAll: c = ( |\r
            | "subset"\r
            c do: [ | :v |\r
                (includes: v) ifFalse: [ ^ false ].\r
            ].\r
            true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: setLikeOperations\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         intersect: c = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: copy.\r
            do: [ | :v |\r
                (c includes: v) ifFalse: [ r remove: v ].\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isEmpty = ( |\r
            | 0 = size).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: comparing\\x7fComment: is self a prefix of c?\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isPrefixOf: c = ( |\r
            | \r
            size <= c size  ifFalse: [^ false].\r
            with: c Do: [ | :prefixElem.  :testElem.  |\r
                prefixElem = testElem ifFalse: [^false].\r
            ].\r
            true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: comparing\\x7fComment: is self a suffix of c?\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isSuffixOf: c = ( |\r
            | \r
            with: c ReverseDo: [ | :suffixElem.  :testElem.  |\r
                suffixElem = testElem ifFalse: [^false].\r
            ].\r
            size  <=  c size).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fComment: Return the key of elem -- Mario, 4/11/95\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         keyOf: elem = ( |\r
            | \r
            keyOf: elem IfAbsent: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         keyOf: elem IfAbsent: ab = ( |\r
            | \r
            "Subtle, but important: it says elem = v, not v = elem.\r
             The argument is in control, not the elements!\r
             You can depend on it!"\r
            findFirst: [| :v | elem = v] IfPresent: [| :v. :k. | k] IfAbsent: ab).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         keyedStoreStringIfFail: fb = ( |\r
             atPuts.\r
             r.\r
            | \r
            "first collect a series of  ... Put: ..., then sort them\r
             to get a fixpoint"\r
\r
            atPuts: list copyRemoveAll.\r
            do: [|:v. :k|\r
                atPuts addLast:\r
                    ( k storeStringIfFail: [|:e| ^ fb value: e] ),\r
                    ')',\r
                    ' Put: (',\r
                    ( v storeStringIfFail: [|:e| ^ fb value: e] ),\r
                    ')'\r
            ].\r
            atPuts: atPuts asVector.\r
            areKeysOrdered ifFalse: [ atPuts: atPuts copySort].\r
\r
            r: '[|d|\\n\\td: ' & collectionName & ' copyRemoveAll.\\n'.\r
            atPuts do: [| :s. :i. | \r
                r: r & '\\td at: (' & s & '.\\n'.\r
            ].\r
            r: r & '] value'.\r
            r flatString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         keys = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: list copyRemoveAll.\r
            do: [|:e. :k| r addLast: k].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         leftBracket = '{'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mapBy: eb = ( |\r
            | mapBy: eb Into: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mapBy: eb Into: c = ( |\r
            | \r
            do: [|:v. :k| c add: (eb value: v With: k) WithKey: k].\r
            c).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         max = ( |\r
            | reduceWith: [|:e1. :e2| e1 max: e2] IfSingleton: [|:e| e ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mean = ( |\r
            | sum /~ size).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         median = ( |\r
             v.\r
            | \r
            v: asVector copySort.\r
            (v at: size/- 2) mean: (v at: size/+ 2)).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         min = ( |\r
            | reduceWith: [|:e1. :e2| e1 min: e2] IfSingleton: [|:e| e ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minContentsSize = 2.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minElSize = 15.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         nonEmpty = ( |\r
            | isEmpty not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         noneSatisfy: b = ( |\r
            | \r
            findFirst: b IfPresent: false IfAbsent: true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         occurrencesOf: v = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 i <- 0.\r
                } \r
            | \r
            do: [|:e| v = e ifTrue: [i: i succ]].\r
            i).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: searching\\x7fComment: Returns a dictionary mapping each element of this\r
collection to the number of times it occurs in\r
this collection. -- Adam, 5/04\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         occurrencesOfEachElement = ( |\r
             occurrences.\r
            | \r
            occurrences: dictionary copyRemoveAll.\r
            do: [|:e|\r
              occurrences if: e\r
                IsPresentPut: [|:n| n succ] AndDo: []\r
                 IfAbsentPut: [     1     ] AndDo: [].\r
            ].\r
            occurrences).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'ModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'orderedClonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         percentile: nth = ( |\r
            | \r
            asVector copySort at: (size * nth) / 100).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fComment: Most collections don\\'t print keys...\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         printStringKey: k = ( |\r
            | '').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fComment: No longer a general method.\r
Use this only for collections, and only\r
for collections of concrete objects.\r
-- dmu\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringSize: smax Depth: dmax = ( |\r
             r.\r
             sizePerEl.\r
             totalSubSize.\r
            | \r
            (dmax <= 0) ||\r
            ((collectionName size +\r
              leftBracket size + continued size +\r
              minContentsSize) >= smax) ifTrue: [\r
                ^ collectionName copyAtMostWithEllipsis: smax.\r
            ].\r
            size = 0 ifTrue: [ ^ collectionName, leftBracket, rightBracket ].\r
\r
            totalSubSize: smax -\r
                (size * separator size) - collectionName size -\r
                leftBracket size - rightBracket size.\r
            sizePerEl: totalSubSize / size max: minElSize.\r
            r: buildStringWith: [ | :e. :k. :oldStr. elString. newSize |\r
                elString:\r
                    (printStringKey: k) &\r
                    (e printStringSize: sizePerEl Depth: dmax pred).\r
                newSize:\r
                    oldStr flatSizeHint + separator size +\r
                    elString flatSizeHint + continued size.\r
                newSize > smax ifTrue: [ ^ (oldStr & continued) flatString ].\r
                elString].\r
            r flatString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         product = ( |\r
            | \r
            reduceWith: [|:e1. :e2| e1 * e2] IfSingleton: [|:e| e] IfEmpty: 1).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reduceWith: b = ( |\r
            | \r
            reduceWith: b IfSingleton: [ error: 'singleton!' ]\r
                              IfEmpty: [ error: 'I am empty!' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reduceWith: b IfSingleton: sb = ( |\r
            | \r
            reduceWith: b IfSingleton: sb IfEmpty: [ error: 'I am empty!' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reduceWith: b IfSingleton: sb IfEmpty: mt = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            size = 1 ifTrue: [ ^ sb value: first ].\r
            doFirst: [|:e| r: e]\r
              MiddleLast: [|:e| r: b value: r With: e]\r
              IfEmpty: [r: mt value].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         remove: x = ( |\r
            | \r
            remove: x IfAbsent: [ error: x printString, ' is absent' ]. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeAll: aCollection = ( |\r
            | \r
            aCollection do: [|:e| remove: e].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         rightBracket = '}'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         rootMeanSquare = ( |\r
             n.\r
             sumsq <- 0.\r
            | \r
            n: size.\r
            do: [|:x| sumsq: sumsq + (x / n) square ].\r
            sumsq squareRoot).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         separator = ', '.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         size = ( | {\r
                 'ModuleInfo: Module: collection InitialContents: FollowSlot'\r
                \r
                 i <- 0.\r
                } \r
            | \r
            do: [i: i succ].\r
            i).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: accessing\\x7fComment: If this collection has only one element, return that element.\r
Otherwise, raise an error.\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         soleElement = ( |\r
            | \r
            ifNone: raiseError\r
             IfOne: [|:e| e]\r
            IfMany: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sortedBy: cmp Do: b = ( |\r
             queue.\r
            | \r
            "If empty, just return"\r
            isEmpty ifTrue: [^ self].\r
            queue: priorityQueue copyRemoveAll.\r
            queue sorter: cmp.\r
            do: [| :el | queue add: el].\r
            [queue isEmpty] whileFalse: [b value: queue removeFirst].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sortedDo: b = ( |\r
            | sortedBy: ascendingOrder Do: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         standardDeviation = ( |\r
             m.\r
            | \r
            m: mean.\r
            (reduceWith: [|:sum. :x| sum + ((x - m) square /= size pred)]) squareRoot).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         statePrintString = ( |\r
            | \r
            size <= 7  ifTrue: [ statePrintStringOfElements ] False: [statePrintStringOfSize ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         statePrintStringOfElements = ( |\r
             r <- ''.\r
            | \r
                         "safe name prevents loops if collection contains itself"\r
\r
                        doFirst:      [|:e| r: r &      (reflect: e) safeName]\r
                          MiddleLast: [|:e| r: r & ', ' & (reflect: e) safeName]\r
                          IfEmpty:    [ ^ '' ].\r
\r
            r flatString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         statePrintStringOfSize = ( |\r
            | size printString, ' elements').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringForUnkeyedCollectorIfFail: fb = ( |\r
             ss.\r
            | \r
            "used by unkeyed collections to get a string for a (foo1 & foo2)"\r
            size > 60 ifTrue: [^ fb value: 'too big'].\r
            ss: asVector copyMappedBy: [|:e| \r
                '(', (e storeStringIfFail: [|:e| ^ fb value: e]), ')'.\r
            ].\r
            isOrdered ifFalse: [ ss sort ].\r
            ss reduceWith: [|:e1. :e2| e1, '\\n\\t& ', e2]\r
              IfSingleton: [|:e1| ^ 'collector copyFirst: ', e1]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | \r
            "used by file out to file out a nice string for empty collections"\r
            isEmpty  \r
                ifFalse: [ fb value: 'collection not empty'     ]\r
                   True: [ collectionName, ' ', 'copyRemoveAll' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringNeeds = ( |\r
            | prototype).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: reducing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sum = ( |\r
            | \r
            reduceWith: [|:e1. :e2| e1 + e2] IfSingleton: [|:e| e] IfEmpty: 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         unkeyedStoreStringIfFail: fb = ( |\r
            | \r
            isEmpty ifTrue: [^ collectionName, ' ', 'copyRemoveAll'].\r
            '(',\r
                ( storeStringForUnkeyedCollectorIfFail: [|:e| ^ fb value: e] ),\r
             ') as', collectionName capitalize).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         with: c Do: b = ( |\r
            | \r
            c withNonindexable: self Do: [|:v1. :v2. :k1. :k2|\r
                b value: v2 With: v1 With: k2 With: k1].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: collection InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         withNonindexable: c Do: b = ( |\r
            | \r
            error: 'cannot co-iterate these two collections'.\r
            self).\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules collection postFileIn\r
`;var $t=` 'Sun-$Revision: 30.10 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collector = bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'collector' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals collector.\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         element <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         flatSizeCache.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         index <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collector = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'collector' -> () From: ( |\r
             {} = 'Comment: A collector accumulates a collection of collections to be\r
concatenated. The resulting structure can be later converted into\r
a normal collection. Examples:\r
\r
    (1 & 2 & 3) asVector\r
    (1 & (65 asCharacter & 66 asCharacter) asString & 17) asList\r
\r
The contents of a collector can also be flattened by concatenating\r
its elements (assumed to be collections) to produce a single, flat\r
collection. This allows an application to construct a large collection\r
from a number of smaller ones efficiently by deferring all concatenations\r
until the size of the final result is known. This reduces the cost of\r
building a collection by concatenating N shorter collections from O(N^2)\r
to O(N). Examples:\r
\r
    (\\'this\\' & \\' is\\' & \\' a\\' & \\' test\\') flatString\r
    [| s <- \\'\\' | 1000 do: [| :i | s: s & i printString]. s flatString\r
\r
Note: Collectors never contain collectors. If the argument to & is\r
a collector (discovered by double-dispatching, its elements are appended\r
to the receiver. Thus, 1 & (2 & 3) is the same as (1 & 2) & 3. That is,\r
& is associative.\r
\r
Note: flatSizeCache caches the result of computing the size of the flattened\r
collection derived from this collector. This cached value is only a hint; it\r
can lie if some of the elements of the collector change size!\r
\\x7fModuleInfo: Creator: traits collector.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'collector' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         previous.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot'\r
        \r
         collector = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'collector' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'collector' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules collector.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.10 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         & el = ( |\r
            | el appendToCollector: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Comment: _\\x7fModuleInfo: Module: collector InitialContents: FollowSlot'\r
        \r
         append: el = ( |\r
            | \r
            ((collector clone element: el) index: index succ) previous: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         appendToCollector: c = ( |\r
             r.\r
             this.\r
             toAdd <- bootstrap stub -> 'globals' -> 'list' -> ().\r
            | \r
            toAdd: toAdd copyRemoveAll.\r
            this: self.\r
            [this isNil] whileFalse: [\r
                toAdd addFirst: this element.\r
                this: this previous.\r
            ].\r
            r: c.\r
            toAdd do: [| :el | r: r append: el].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: conversions\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asByteVector = ( |\r
            | byteVector    copyContaining: asVector).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: conversions\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asList = ( |\r
            | \r
            prependIntoGrowable: list By: [|:r. :e| r addFirst: e element]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: conversions\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asString = ( |\r
            | mutableString copyContaining: asVector).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: conversions\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asVMByteVector = ( |\r
            | asByteVector).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: conversions\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asVector = ( | {\r
                 'ModuleInfo: Module: collector InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: vector copySize: index succ.\r
            reverseDo: [|:this|  r at: this index Put: this element].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         computeFlatSizeHint = ( |\r
             this.\r
             total <- 0.\r
            | \r
            this: self.\r
            [this isNil] whileFalse: [\r
                this flatSizeCache \r
                    ifNotNil: [ ^ total + this flatSizeCache ].\r
                total: total + this element size.\r
                this: this previous.\r
            ].\r
            total).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyFirst: el = ( |\r
            | collector clone element: el).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatByteVector = ( |\r
            | \r
            flattenIntoIndexable: byteVector    MapBy: [|:e| e asByte]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatList = ( |\r
            | \r
            prependIntoGrowable: list By: [|:r. :e| r addAllFirst: e element]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatSet = ( |\r
            | \r
            prependIntoGrowable: list By: [|:r. :e| r addAll:      e element]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatSizeHint = ( |\r
            | \r
            flatSizeCache: computeFlatSizeHint.\r
            flatSizeCache).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatString = ( |\r
            | \r
            flattenIntoIndexable: mutableString MapBy: [|:e| e asByte]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatVector = ( |\r
            | \r
            flattenIntoIndexable: vector        MapBy: [|:e| e       ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         flattenIntoIndexable: proto MapBy: mapBlock = ( |\r
             start.\r
             v.\r
            | \r
            start: realFlatSize.\r
            v: proto copySize: start.\r
            reverseDo: [|:this. c|\r
                c: this element.\r
                start: start - c size.\r
\r
                "hack: worth 37% improvement on the following test:\r
                    a: collector copyFirst: 1 asVector.\r
                    10000 do: [ a: a & 1 asVector].\r
                    _Scavenge. [a flatVector] realTime"\r
\r
                0 upTo: c size Do: [| :i |\r
                    v at: start + i Put: mapBlock value: c at: i.\r
                ].\r
            ].\r
            v).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prependIntoGrowable: proto By: prependBlock = ( | {\r
                 'ModuleInfo: Module: collector InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: proto copyRemoveAll.\r
            reverseDo: [|:e| prependBlock value: r With: e].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: flattening\\x7fModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         realFlatSize = ( |\r
             this.\r
             total <- 0.\r
            | \r
            this: self.\r
            [this isNil] whileFalse: [\r
                total: total + this element size.\r
                this: this previous.\r
            ].\r
            total).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseDo: doBlock = ( |\r
             this.\r
            | \r
            this: self.\r
            [this isNil] whileFalse: [\r
                doBlock value: this.\r
                this: this previous.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'ModuleInfo: Module: collector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         statePrintString = ( |\r
            | index succ printString, ' elements').\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules collector postFileIn\r
`;var Gt=` 'Sun-$Revision: 30.10 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> () From: ( | {\r
         'ModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         defaultBehavior* = bootstrap setObjectAnnotationOf: bootstrap stub -> 'defaultBehavior' -> () From: ( |\r
             {} = 'Comment: This is the default behavior for the lobby and objects that\r
inherit from it. Most objects in the system inherit from the lobby.\\x7fModuleInfo: Creator: defaultBehavior.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         != x = ( |\r
            | ( = x ) not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: identity\\x7fComment: == and !== should usually be avoided; if you really care\r
                  about object identities then you should probably be using\r
                  mirrors, since object identity is a reflective concept.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         !== x = ( |\r
            | ( == x ) not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: collectorMaking\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         & el = ( |\r
            | el appendToCollector: (collector copyFirst: self)).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: identity\\x7fComment: == and !== should usually be avoided; if you really care\r
                  about object identities then you should probably be using\r
                  mirrors, since object identity is a reflective concept.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         == x = ( |\r
            | _Eq: x).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: pairing\\x7fComment: create a point\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         @ y = ( |\r
            | point copyX: self Y: y).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: collectorMaking\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         appendToCollector: c = ( |\r
            | c append: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: reflecting\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asMirror = ( |\r
            | reflect: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: converting\\x7fComment: override me to get a specialized outliner\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asOutliner = ( |\r
            | \r
            selfObjectModel newOutlinerFor: asMirror).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: converting\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asString = ( |\r
            | \r
            printString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: copying\\x7fComment: return a shallow copy of the receiver\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         clone = ( |\r
            | _CloneIfFail: [|:error|\r
                'outOfMemoryError' == error ifFalse: [\r
                  error: error\r
                ] True: [\r
                  memory allocationFailed.\r
                  _Clone\r
                ]\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsBigInteger: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsCanonicalString: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsCollection: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsColor: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsColormapEntry: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsDeadActivationMirror: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsDictionary: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsFloat: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsPair: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsRectangle: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsSet: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         equalsSmallInteger: x = ( |\r
            | false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: identity\\x7fComment: == and !== should usually be avoided; if you really care\r
                  about object identities then you should probably be using\r
                  mirrors, since object identity is a reflective concept.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         identityHash = ( |\r
            | _IdentityHash).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isMorph = bootstrap stub -> 'globals' -> 'false' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         key = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: printing\\x7fComment: Used by printString, supplies the name part of the result.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         namePrintString = ( |\r
            | asMirror safeName).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: referencing\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         objectID = ( |\r
            | '<', objectIDNumber printString, '>').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: referencing\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         objectIDNumber = ( |\r
            | \r
            _ObjectID).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairDivide: p = ( |\r
            | p copyX: p x / self  Y:  p y / self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairDivideCeiling: p = ( |\r
            | p copyX: p x /+ self  Y:  p y /+ self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairDivideExact: p = ( |\r
            | p copyX: p x /= self  Y:  p y /= self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairDivideFloor: p = ( |\r
            | p copyX: p x /- self  Y:  p y /- self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairDivideRound: p = ( |\r
            | p copyX: p x /~ self  Y:  p y /~ self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairMax: p = ( |\r
            | p copyX: (p x max: self)  Y:  p y max: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairMean: p = ( |\r
            | p copyX: (p x mean: self)  Y:  p y mean: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairMin: p = ( |\r
            | p copyX: (p x min: self)  Y:  p y min: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairMinus: p = ( |\r
            | p copyX: p x - self  Y:  p y - self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairPlus: p = ( |\r
            | p copyX: p x + self  Y:  p y + self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: doubleDispatching\\x7fComment: double-dispatching for pairs. 4/91 dmu _\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         pairTimes: p = ( |\r
            | p copyX: p x * self  Y:  p y * self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: printing\\x7fComment: Print me out on the standard output.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         print = ( |\r
            | printString print. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printLine = ( |\r
            | print. '\\n' print. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: printing\\x7fComment: Objects that print should understand the messages printString,\r
and printStringSize:.\r
\r
Children of the lobby may implement just the message printString and\r
inherit reasonable behavior for the other three messages.\r
(Or may implement printStringState, or printStringName.)\r
\r
To get the UI to print an object, its prototype (not traits) should\r
be annotated with isComplete = true.\r
See nameSize: in traits mirror\r
to understand how this works.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printString = ( |\r
             sp.\r
            | \r
            sp: statePrintString.\r
            namePrintString, \r
            (sp isEmpty ifTrue: '' False: ['(', sp, ')'])).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: printing\\x7fComment: An object may implement this if it wants to control the\r
way its printString may be truncated.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringSize: s = ( |\r
             r.\r
            | \r
            r: printString.\r
            r size  <=  s ifTrue:  r  False: [namePrintString]).\r
        } | ) \r
\r
  bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | \r
         error: message = ( | |\r
             _ThrowError: message. )\r
          |)\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: error handling\\x7fComment: same as error: except does not print to the Self shell.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         quietError: message = ( |\r
             env = bootstrap stub -> 'lobby' -> ().\r
            | \r
            env process this suspendWithError:\r
                (env processErrors userError copy\r
                    receiver: self)\r
                    message:  (ensureString: message).\r
            env process this errorContinueValue).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: reflecting\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reflect: x = ( |\r
            | x _Mirror).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: printing\\x7fComment: Part of printString, prints out the specialized state part.\r
Should be overriden in order to print out my state.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         statePrintString = ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value: a = ( |\r
            | value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value: a With: b = ( |\r
            | value: a).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value: a With: b With: c = ( |\r
            | value: a With: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value: a With: b With: c With: d = ( |\r
            | value: a With: b With: c).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value: a With: b With: c With: d With: e = ( |\r
            | \r
            value: a With: b With: c With: d).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value: a With: b With: c With: d With: e With: f = ( |\r
            | value: a With: b With: c With: d With: e).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: evaluating\\x7fComment: \r
Convenient behavior for key/value and value* messages. By default, an\r
object is its own key and value. The default value:{With:} messages\r
strip off the trailing argument and retry. For example, this behavior\r
allows a block taking one argument to be substituted for one taking two\r
arguments when only the first argument is of interest.\\x7fModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value: a With: b With: c With: d With: e With: f With: g = ( |\r
            | \r
            value: a With: b With: c With: d With: e With: f).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         defaultBehavior = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'defaultBehavior' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'defaultBehavior' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules defaultBehavior.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'defaultBehavior' -> () From: ( | {\r
         'ModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
" bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'defaultBehavior' -> () From: ( | {\r
         'ModuleInfo: Module: defaultBehavior InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) "\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'defaultBehavior' -> () From: ( | {\r
         'ModuleInfo: Module: defaultBehavior InitialContents: FollowSlot'\r
        \r
         myComment <- 'behavior for the lobby and objects that inherit from it'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'defaultBehavior' -> () From: ( | {\r
         'ModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.10 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'defaultBehavior' -> () From: ( | {\r
         'ModuleInfo: Module: defaultBehavior InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules defaultBehavior postFileIn\r
`;var Yt=` 'Sun-$Revision: 30.10 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fComment: e -- natural logarithm base\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         e = 2.71828175.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fComment: IEEE infinity--larger than any other float\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         infinity =  1e100 "infinity".\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         float = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'float' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'float' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules float.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'float' -> () From: ( | {\r
         'ModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'float' -> () From: ( | {\r
         'ModuleInfo: Module: float InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'float' -> () From: ( | {\r
         'ModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         myComment <- 'Behavior for floating point numbers.'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'float' -> () From: ( | {\r
         'ModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.10 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'float' -> () From: ( | {\r
         'ModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fComment: pi -- a nice mnuemonic to have\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         pi = 3.14159.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         float = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'float' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits float.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         != a = ( |\r
            | asFloat _FloatNE: a IfFail: [(= a) not]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         % a = ( |\r
            | \r
             asFloat _FloatMod: a IfFail: [| :error. :name. |\r
            "Return receiver a receiver. Obeys identity: a%b = a - (b * a/b)."\r
                ('badTypeError' == error) ifTrue: [\r
                    " use double dispatching "\r
                    a moduloFloat: asFloat ] False: [\r
                primitiveFailedError: error Name: name ]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         * a = ( |\r
            | asFloat _FloatMul: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a multiplyFloat: asFloat ] False: [\r
            primitiveFailedError: error Name: name ]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         + a = ( |\r
            | asFloat _FloatAdd: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a addFloat: asFloat ] False: [\r
            primitiveFailedError: error Name: name ]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         - a = ( |\r
            | asFloat _FloatSub: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a subtractFloat: asFloat ] False: [\r
            primitiveFailedError: error Name: name ]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         / a = ( |\r
            | asFloat _FloatDiv: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a divideFloat: asFloat ] False: [\r
            primitiveFailedError: error Name: name ]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /+ a = ( |\r
            | (/ a) ceil  asInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /- a = ( |\r
            | (/ a) floor asInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /= a = ( |\r
            | / a).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /~ a = ( |\r
            | / a).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         < a = ( |\r
            | asFloat _FloatLT: a IfFail: [\r
            a reverseLessThanFloat: asFloat]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         <= a = ( |\r
            | asFloat _FloatLE: a IfFail: [\r
            a reverseLessThanOrEqualFloat: asFloat]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = a = ( |\r
            | asFloat _FloatEQ: a IfFail: [\r
            a equalsFloat: asFloat]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         > a = ( |\r
            | asFloat _FloatGT: a IfFail: [\r
            a reverseGreaterThanFloat: asFloat]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         >= a = ( |\r
            | asFloat _FloatGE: a IfFail: [\r
            a reverseGreaterThanOrEqualFloat: asFloat]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         addBigInteger: a = ( |\r
            | a asFloat + asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         addFloat: a = ( |\r
            | a + asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         addSmallInteger: a = ( |\r
            | a asFloat + asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asBigInteger = ( |\r
            | asInteger asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asFloat = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fComment: fix this to handle big floats, too\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asInteger = ( |\r
            | asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSmallIntegerIfFail: fb = ( |\r
            | \r
            asFloat _FloatAsIntIfFail: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: miscellaneous\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bitSize = ( |\r
            | typeSizes bitSize:  'self_float').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: miscellaneous\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         byteSize = ( |\r
            | typeSizes byteSize: 'self_float').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ceil = ( |\r
            | asFloat _FloatCeil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         compare: x IfLess: lb Equal: eb Greater: gb = ( |\r
            | \r
            ( \r
               _FloatLT: x "Hack! This method is an optimization--dmu"\r
                 IfFail: [^resend.compare: x IfLess: lb Equal: eb Greater: gb]\r
            ) ifTrue: lb False: [ = x ifTrue: eb False: gb ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         compareBigInteger: a IfLess: lb Equal: eb Greater: gb = ( |\r
            | \r
            asFloat compare: a asFloat IfLess: lb Equal: eb Greater: gb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         divideBigInteger: a = ( |\r
            | a asFloat / asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         divideFloat: a = ( |\r
            | a / asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         divideSmallInteger: a = ( |\r
            | a asFloat / asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         equalsBigInteger: a = ( |\r
            | asFloat = a asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         equalsFloat: a = ( |\r
            | a = asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         equalsSmallInteger: a = ( |\r
            | a asFloat = asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         floor = ( |\r
            | asFloat _FloatFloor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | identityHash).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         moduloBigInteger: a = ( |\r
            | a asFloat % asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         moduloFloat: a = ( |\r
            | a % asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         moduloSmallInteger: a = ( |\r
            | a asFloat % asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         multiplyBigInteger: a = ( |\r
            | a asFloat * asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         multiplyFloat: a = ( |\r
            | a * asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         multiplySmallInteger: a = ( |\r
            | a asFloat * asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: children\\x7fComment: for efficiency (avoid conversions)\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         one = 1.0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'ModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'number' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printString = ( |\r
            | \r
            asFloat _FloatPrintString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringPrecision: p = ( |\r
            | \r
            asFloat _FloatPrintStringPrecision: p asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseGreaterThanFloat: a = ( |\r
            | a > asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseGreaterThanOrEqualFloat: a = ( |\r
            | a >= asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         reverseGreaterThanOrEqualSmallInteger: a = ( |\r
            | a asFloat >= asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         reverseGreaterThanSmallInteger: a = ( |\r
            | a asFloat > asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseLessThanFloat: a = ( |\r
            | a < asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseLessThanOrEqualFloat: a = ( |\r
            | a <= asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         reverseLessThanOrEqualSmallInteger: a = ( |\r
            | a asFloat <= asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: comparing\\x7fComment: Normally would not implement these, but floats are \r
                  special--dmu\r
                  By implementing them, we get a good speedup (Hack!)\r
                  I do not understand why these are double-dispatched, though _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         reverseLessThanSmallInteger: a = ( |\r
            | a asFloat < asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: functions\\x7fComment: raise to a power; receiver is exponent, argument is base\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reversePower: base = ( |\r
            | error: 'fractional exponent').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         round = ( |\r
            | asFloat _FloatRound).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         squareRootPrecision = ( |\r
            | / 10000).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
             s1 <- ''.\r
             s2 <- ''.\r
            | \r
            = infinity         ifTrue: [^ ' 1e100 "infinity"'].\r
            = infinity negate  ifTrue: [^ '-1e100 "negative infinity"'].\r
            "We have two forms of printStrings for floats. Pick whichever\r
             causes the least precision loss in this particular case.\r
             Format 1, obtained by 'printString' may use scientific notation\r
             like 1e-9, but never (seems to) have more than 6 digits of\r
             precision. \r
             Format 2, obtained by 'printStringPrecision:' may have more digits\r
             of precision, but seems to never use scientific notation."\r
            s1: printString.\r
            absoluteValue >= maxSmallInt ifTrue: [\r
                "The Self parser is broken! It can't parse a float constant of\r
                 the form 1000000000.345 when the integer part (as in this \r
                 example) is greater than maxSmallInt. So in this case we \r
                 should not even consider using this format for storeStrings."\r
                ^ s1.\r
            ].\r
            s2: (printStringPrecision: 8). "8 digits of precision, but\r
                                             no exponential notation."\r
            (- s1 eval) absoluteValue compare: (- s2 eval) absoluteValue\r
                        IfLess: s1\r
                         Equal: [s1 size <= s2 size ifTrue: s1 False: s2]\r
                       Greater: s2).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         subtractBigInteger: a = ( |\r
            | a asFloat - asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subtractFloat: a = ( |\r
            | a - asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: float InitialContents: FollowSlot'\r
        \r
         subtractSmallInteger: a = ( |\r
            | a asFloat - asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: coercions\\x7fComment: these return floats\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         truncate = ( |\r
            | asFloat _FloatTruncate).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: children\\x7fComment: for efficiency (avoid conversions)\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         two = 2.0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'float' -> () From: ( | {\r
         'Category: children\\x7fComment: for efficiency (avoid conversions)\\x7fModuleInfo: Module: float InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         zero = 0.0.\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules float postFileIn\r
`;var Xt=`button _AddSlots: (| \r
	parent* = traits gui_widget.\r
	text_widget* = mixins gui_text_widget.\r
	gui_parent <- nil.\r
	onPress = (| | 'onPress').\r
	onRelease = (| | 'onRelease').\r
|)`;var Zt=`canvas _AddSlots: (|\r
	widgets = list clone.\r
	parent* = traits gui_widget.\r
	superwidget* = mixins gui_superwidget.\r
    gui_parent <- nil.\r
	addOutliner: object = (| outliner. slotsContainer. indexableContainer. isVector. indexableLabel. |\r
		object _GetGUIRepresentation ifNotNil: [\r
			canvas removeWidget: object _GetGUIRepresentation.\r
		].\r
\r
		outliner: container wcopy.\r
		outliner setSizeWidth: 0.3 Height: 0.5.\r
		outliner _AddSlots: (| object = object|).\r
		fillOutlinerSkeleton: outliner Object: object.\r
\r
		slotsContainer: scrollableContainer wcopy.\r
		slotsContainer setSizeWidth: 1 Height: 4.\r
		outliner addWidget: slotsContainer.\r
		outliner _AddSlots: (|slotsContainer = slotsContainer|).\r
		fillOutlinerSlots: outliner Object: object.\r
\r
		isVector: true.\r
		object _SizeIfFail: [isVector: false].\r
		isVector ifTrue: [\r
			indexableLabel: label clone.\r
			indexableLabel text: 'Indexable'.\r
			indexableLabel setSizeWidth: 1 Height: 0.5.\r
			outliner addWidget: indexableLabel.\r
\r
			indexableContainer: scrollableContainer wcopy.\r
			indexableContainer setSizeWidth: 1 Height: 4.\r
			outliner addWidget: indexableContainer.\r
			outliner _AddSlots: (|indexableContainer = indexableContainer|).\r
			fillOutlinerIndexable: outliner Object: object.\r
		].\r
\r
		addWidget: outliner.\r
		object _SetGUIRepresentation: outliner.\r
	).\r
\r
	fillOutlinerSkeleton: outliner Object: object = (| buttonBar. evaluatorButton. closeButton. |\r
		outliner addWidget: (label clone text: object _GetName) setSizeWidth: 1 Height: 0.5.\r
\r
		buttonBar: container wcopy.\r
		buttonBar setSizeWidth: 1 Height: 0.5.\r
		buttonBar orientation: 'horizontal'.\r
		evaluatorButton: button clone.\r
		evaluatorButton text: 'Evaluator'.\r
		evaluatorButton _AddSlots: (|onRelease = (| evaluatorContainer. input. innerButtonBar. temp. |\r
			evaluatorContainer: container wcopy.\r
			input: textInput clone.\r
			evaluatorContainer addWidget: input.\r
			innerButtonBar: container wcopy orientation: 'horizontal'.\r
			innerButtonBar addWidget: (button clone text: 'Get It') _AddSlots: (| input = input. onRelease = (| | canvas addOutliner: (gui_parent gui_parent gui_parent object _RunCodeInContext: input text)) |).\r
			innerButtonBar addWidget: (button clone text: 'Do It') _AddSlots: (| input = input. onRelease = (| | gui_parent gui_parent gui_parent object _RunCodeInContext: input text) |).\r
			innerButtonBar addWidget: (button clone text: 'Close') _AddSlots: (| onRelease = (| temp. | \r
				temp: gui_parent gui_parent gui_parent size.\r
				gui_parent gui_parent gui_parent setSizeWidth: (temp width) Height: (temp height - 0.1).\r
				temp: gui_parent gui_parent gui_parent position.\r
				gui_parent gui_parent gui_parent setPositionX: (temp x) Y: (temp y + 0.1).\r
				gui_parent gui_parent gui_parent removeWidget: gui_parent gui_parent.\r
			)|).\r
			evaluatorContainer addWidget: innerButtonBar.\r
			gui_parent gui_parent addWidget: evaluatorContainer.\r
			temp: gui_parent gui_parent size.\r
			gui_parent gui_parent setSizeWidth: (temp width) Height: (temp height + 0.1).\r
			temp: gui_parent gui_parent position.\r
			gui_parent gui_parent setPositionX: (temp x) Y: (temp y - 0.1).\r
		)|).\r
		closeButton: button clone.\r
		closeButton text: 'Close'.\r
		closeButton _AddSlots: (|onRelease = (| | canvas removeWidget: gui_parent gui_parent)|).\r
		buttonBar addWidget: evaluatorButton.\r
		buttonBar addWidget: closeButton.\r
		outliner addWidget: buttonBar.\r
	).\r
\r
	fillOutlinerSlots: outliner Object: object = (| slotNameVector. methodNameVector. slotsContainer. |\r
		slotsContainer: outliner slotsContainer.\r
		slotsContainer widgets do: [|:x| slotsContainer removeWidget: x].\r
\r
		slotNameVector: object _GetParentSlotsAsVector.\r
\r
		slotNameVector do:\r
			[| :slotName. slotButton. |\r
				slotButton: button clone.\r
				slotButton _AddSlots: (| textWithoutStar = slotName|).\r
				slotButton text: slotName , '*'.\r
				slotButton _AddSlots: (| onRelease = (| | canvas addOutliner: (gui_parent gui_parent object _GetSlot: textWithoutStar))|).\r
				slotsContainer addWidget: slotButton].\r
\r
		slotNameVector: object _GetDataSlotsAsVector.\r
\r
		slotNameVector do:\r
			[| :slotName. slotButton. |\r
				slotButton: button clone.\r
				slotButton text: slotName.\r
				slotButton _AddSlots: (| onRelease = (| | canvas addOutliner: (gui_parent gui_parent object _GetSlot: text))|).\r
				slotsContainer addWidget: slotButton].\r
\r
		methodNameVector: object _GetMethodSlotsAsVector.\r
\r
		methodNameVector do:\r
			[| :methodObject. methodContainer. methodLabel. methodCode. methodButtons. updateButton. resetButton. |\r
				methodLabel: label clone setSizeWidth: 0.30 Height: 1.\r
				methodCode: textInput clone.\r
				methodLabel text: methodObject name.\r
				methodCode _AddSlots: (| originalCode <- methodObject code|).\r
				methodCode text: methodObject code.\r
\r
				methodButtons: container wcopy setSizeWidth: 0.1 Height: 1.\r
				updateButton: button clone text: ''.\r
				updateButton setColorR: 0.1 G: 0.7 B: 0.5 A: 1.\r
				updateButton _AddSlots: (| methodCode = methodCode. methodLabel = methodLabel. |).\r
				updateButton _AddSlots: (|onRelease = (| addSlotsCommand. | \r
					addSlotsCommand: '_AddSlots: (| ' , methodLabel text , ' = (' , methodCode text , ')|)'.\r
					gui_parent gui_parent gui_parent gui_parent object _RunCodeInContext: addSlotsCommand.\r
				) |).\r
				resetButton: button clone text: ''.\r
				resetButton setColorR: 0.6 G: 0.2 B: 0.3 A: 1.\r
				resetButton _AddSlots: (| methodCode = methodCode |).\r
				resetButton _AddSlots: (|onRelease = (| | methodCode text: methodCode originalCode)|).\r
				methodButtons addWidget: updateButton.\r
				methodButtons addWidget: resetButton.\r
\r
				methodContainer: container wcopy.\r
				methodContainer orientation: 'horizontal'.\r
				((methodContainer addWidget: methodLabel) addWidget: methodCode) addWidget: methodButtons.\r
				slotsContainer addWidget: methodContainer].\r
		\r
	).\r
\r
	fillOutlinerIndexable: outliner Object: object = (| slotNameVector. methodNameVector. indexableContainer. index. buttonUtil. |\r
		indexableContainer: outliner indexableContainer.\r
		indexableContainer widgets do: [|:x| indexableContainer removeWidget: x].\r
\r
		index: 0.\r
		object do:\r
			[| :valueAtIndex. indexButton. |\r
				indexButton: button clone.\r
				indexButton text: '<' , index asString , '>'.\r
				indexButton _AddSlots: (|\r
						vectorIndex = index.\r
						onRelease = (| | canvas addOutliner: (gui_parent gui_parent object _At: vectorIndex))\r
					|).\r
				indexableContainer addWidget: indexButton.\r
				index: index + 1.\r
			].\r
		\r
	).\r
|).`;var Qt=`container _AddSlots: (|\r
	widgets = list clone.\r
	parent* = traits gui_widget.\r
	superwidget* = mixins gui_superwidget.\r
	gui_parent <- nil.\r
	orientation = (| | _CallMethodByProxy: 'get_orientation' Arguments: nil).\r
	orientation: orient = (| | _CallMethodByProxy: 'set_orientation' Arguments: orient).\r
	orientationIsVertical = (| | orientation == 'vertical').\r
	setOrientationIsVertical: bool = (| | orientation: (bool ifTrue: ['vertical'] False: ['horizontal'])).\r
|).`;var Jt=`label _AddSlots: (| \r
	parent* = traits gui_widget.\r
	text_widget* = mixins gui_text_widget.\r
	gui_parent <- nil.\r
|).\r
`;var to=`mixins _AddSlots: (| gui_superwidget = (|\r
	addWidget: widget = (| | _CallMethodByProxy: 'add_widget' Arguments: widget. widgets add: widget. widget gui_parent: self. self).\r
	removeWidget: widget = (| | \r
    	_CallMethodByProxy: 'remove_widget' Arguments: widget.\r
    	widgets remove: widget IfAbsent: ['widget not present to remove'].\r
		widget gui_parent: nil. self).\r
	removeAllWidgets = (| |\r
		widgets do: [|:w| removeWidget: w].\r
	).\r
	wcopy = (| c. | c: clone. c _AddSlots: (| widgets = list copyRemoveAll|). c).\r
|) |).`;var oo=`mixins _AddSlots: (| gui_text_widget = (|\r
	text = (| | _CallMethodByProxy: 'get_text' Arguments: nil).\r
	text: t = (| | _CallMethodByProxy: 'set_text' Arguments: t).\r
|) |)`;var eo=`scrollableContainer _AddSlots: (|\r
	widgets = list clone.\r
	parent* = traits gui_widget.\r
	superwidget* = mixins gui_superwidget.\r
    gui_parent <- nil.\r
	orientation = (| | _CallMethodByProxy: 'get_orientation' Arguments: nil).\r
	orientation: orient = (| | _CallMethodByProxy: 'set_orientation_clone' Arguments: orient).\r
	orientationIsVertical = (| | orientation == 'vertical').\r
	setOrientationIsVertical: bool = (| | orientation: (bool ifTrue: ['vertical'] False: ['horizontal'])).\r
|).`;var io=`_AddSlots: (| testContainer = container wcopy. \r
			  subContainer = container wcopy. \r
			  spacingContainer = container wcopy. \r
			  testScrollable = scrollableContainer wcopy. \r
			  specialLabel = (label clone text: '5') setSizeWidth: 1 Height: 0.3.\r
			  specialButton = (button clone text: '6') setSizeWidth: 1 Height: 0.3|).\r
testContainer setSizeWidth: 0.25 Height: 0.4.\r
testContainer addWidget: \r
	((((subContainer setOrientationIsVertical: false) setSizeWidth: 1 Height: 0.2)\r
		addWidget: ((label clone text: '1') setSizeWidth: 1 Height: 1))\r
		addWidget: ((button clone text: '2') setSizeWidth: 1 Height: 1)).\r
testContainer addWidget: testScrollable.\r
testScrollable addWidget: ((label clone text: '1') setSizeWidth: 1 Height: 1).\r
testScrollable addWidget: ((label clone text: '1') setSizeWidth: 1 Height: 0.3).\r
testScrollable addWidget: ((label clone text: '1') setSizeWidth: 1 Height: 0.3).\r
testScrollable addWidget: ((label clone text: '1') setSizeWidth: 1 Height: 1).\r
testScrollable addWidget: ((label clone text: '1') setSizeWidth: 1 Height: 0.3).\r
testScrollable addWidget: specialLabel.\r
testScrollable addWidget: specialButton.\r
subContainer setColorR: 0.4 G: 0.1 B: 0.3 A: 1.\r
spacingContainer setColorR: 0.1 G: 0.2 B: 0.5 A: 1.\r
specialLabel setColorR: 0.1 G: 0.2 B: 0.5 A: 1.\r
specialButton setColorR: 0.1 G: 0.7 B: 0.5 A: 1.\r
testContainer addWidget: (textInput clone text: '3').\r
\r
canvas addWidget: testContainer\r
\r
'Containers are always filled in one axis. If horizontal, their subwidgets will fill their entire width, If vertical, their height will be filled'.\r
'To create empty space in a filled axis, add an empty container'.`;var so=`textInput _AddSlots: (| \r
	parent* = traits gui_widget.\r
	text_widget* = mixins gui_text_widget.\r
	gui_parent <- nil.\r
|).`;var lo=`lobby traits _AddSlots: (| gui_widget = (|\r
	parent* = lobby.\r
	position: pos = (| | _CallMethodByProxy: 'set_position' Arguments: pos).\r
	setPositionX: newX Y: newY = (| | position: (| x = newX. y = newY|)).\r
	position = (| | _CallMethodByProxy: 'get_position' Arguments: nil).\r
	size: newSize = (| | _CallMethodByProxy: 'set_size' Arguments: newSize).\r
	setSizeWidth: newWidth Height: newHeight = (| | size: (| height = newHeight. width = newWidth|)).\r
	size = (| | _CallMethodByProxy: 'get_size' Arguments: nil).\r
	setColor: color = (| | _CallMethodByProxy: 'set_color' Arguments: color).\r
	setColorR: newR G: newG B: newB A: newA = (| | setColor: (| r = newR. g = newG. b = newB. a = newA|)).\r
|) |)`;var ro=` '30.25.0'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
        \r
         indexable = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'indexable' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'indexable' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules indexable.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'indexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'indexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'indexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
        \r
         myComment <- 'Indexable collection operations.'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'indexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: InitializeToExpression: (\\'30.25.0\\')\\x7fVisibility: public'\r
        \r
         revision <- '30.25.0'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'indexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         indexable = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( |\r
             {} = 'Comment: vector-like, but not necessarily writable\\x7fModuleInfo: Creator: traits indexable.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: tokenizing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot'\r
        \r
         asTokensSeparatedByItemsSatisfying: aBlock = ( |\r
             result.\r
             token.\r
            | \r
            result: list copyRemoveAll.\r
            token: copyRemoveAll.\r
            do: [|:c|\r
              (aBlock value: c) ifTrue: [\r
                 token isEmpty ifFalse: [result add: token. token: copyRemoveAll]\r
              ] False: [token: token, c ]\r
            ].\r
            token isEmpty ifFalse: [result add: token].\r
            result).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k IfAbsent: b = ( |\r
            | \r
            (firstKey <= k) && [k <= lastKey]\r
                ifTrue: [at: k] False: [b value: k]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAddFirst: x = ( |\r
             r.\r
             s <- 0.\r
            | \r
            s: size.\r
            r: copySize: s succ.\r
            r copyRangeDstPos: 1 SrcArray: self SrcPos: 0 Len: s IfFail: [\r
                do: [|:v. :k| r at: k succ Put: v].\r
            ].\r
            r first: x.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAddLast: x = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: copySize: size succ.\r
            r last: x.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fComment: copy at most n elements\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAtMost: n = ( |\r
            | \r
            size <= n ifTrue: [^copy].\r
            copySize: n).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyFrom: start = ( |\r
            | \r
            "Copy elements in the range [start..lastKey]."\r
            copyFrom: start UpTo: lastKey succ).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyFrom: start Size: n = ( |\r
            | \r
            copyFrom: start UpTo: start + n).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyFrom: start UpTo: stop = ( |\r
             r.\r
            | \r
            "Copy elements in the range [start..stop-1]."\r
            r: copySize: stop - start.\r
            start = firstKey ifTrue: [^r]. "an optimization -- dmu 1/92"\r
\r
            r copyRangeDstPos: 0 SrcArray: self SrcPos: start Len: stop - start IfFail: [\r
                stop - start do: [|:i| r at: i Put: at: i + start].\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         copyRangeDstPos: dstPos SrcArray: srcArray SrcPos: srcPos Len: len IfFail: errBlk = ( |\r
            | errBlk value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRemoveAll = ( |\r
            | copySize: 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyReversed = ( |\r
            | \r
            [ copy ] onReturn: [|:r|\r
              reverseDo: [|:e. :i| r at: size - i - 1 Put: e]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize: n = ( |\r
            | copySize: n FillingWith: filler).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyWithoutFirst = ( |\r
             r.\r
             s <- 0.\r
            | \r
            s: size.\r
            0 = s ifTrue: [^ copySize: 0].\r
            r: (copySize: s pred).\r
            r copyRangeDstPos: 0 SrcArray: self SrcPos: 1 Len: s - 1 IfFail: [\r
                r do: [|:v. :k| r at: k Put: at: k succ].\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyWithoutLast = ( |\r
            | \r
            copySize: size pred).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fComment: If p is a prefix of this object, return a copy of\r
this object with the prefix removed. Otherwise\r
just return a copy of this object. -- Adam & Alex, 4/04\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyWithoutPrefix: p = ( |\r
            | \r
            (p isPrefixOf: self) ifTrue: [copyFrom: p size] False: [copy]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fComment: If s is a suffix of this object, return a copy of\r
this object with the suffix removed. Otherwise\r
just return a copy of this object. -- Adam & Alex, 4/04\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyWithoutSuffix: s = ( |\r
            | \r
            (s isSuffixOf: self) ifTrue: [copyFrom: firstKey UpTo: (lastKey - s size) succ] False: [copy]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         descendantResponsibilities = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'indexable' -> 'descendantResponsibilities' -> () From: ( |\r
             {} = 'Comment: The following methods must be implemented by a descendant.\\x7fModuleInfo: Creator: traits indexable descendantResponsibilities.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | 'Return a copy of the receiver.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize: n FillingWith: filler = ( |\r
            | \r
            'Return a copy of the receiver with size n. If n is\r
             larger than the size of the receiver, fill the extra\r
             slots with filler.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         do: b = ( |\r
            | \r
            isEmpty ifTrue: [^ self].  "An optim."\r
            firstKey to: lastKey Do: [|:i| b value: (at: i) With: i].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         filler = bootstrap stub -> 'globals' -> 'nil' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         findSubstring: subString IfPresent: presentBlock IfAbsent: absentBlock = ( |\r
            | \r
            findSubstring: subString StartingAt: firstKey IfPresent: presentBlock IfAbsent: absentBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         findSubstring: subString StartingAt: start IfPresent: presentBlock IfAbsent: absentBlock = ( |\r
            | \r
            start  to:  size - subString size  Do: [|:i|\r
              subString findFirst: [|:c. :j| c != (at: i + j)]\r
                        IfPresent: []\r
                        IfAbsent:  [^ presentBlock value: i].\r
            ].\r
            absentBlock value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         firstIfAbsent: noneBlk = ( |\r
            | \r
            at: firstKey IfAbsent: noneBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         firstKey = 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         if: error IsIndex: outOfBoundsBlock Index: i ElseFailPrim: prim = ( |\r
            | \r
            ('badIndexError' isPrefixOf: error) ||\r
            ['badSignError'  isPrefixOf: error] \r
                ifTrue: [outOfBoundsBlock value: i]\r
                 False: [primitiveFailedError: error Name: prim]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includesSubstring: subString = ( |\r
            | \r
            findSubstring: subString IfPresent: true IfAbsent: false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isOrdered = bootstrap stub -> 'globals' -> 'true' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: split and join\\x7fComment: Joins a collection of items with seq. Returns a\r
a collection with the same type as seq.\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         joinUsing: seq = ( |\r
             nc.\r
            | \r
            nc: seq copyRemoveAll.\r
            do: [|:e| nc: nc, e, seq].\r
            nc isEmpty\r
             ifTrue: [ nc ]\r
              False: [ nc copyFrom: 0 UpTo: nc size - seq size ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         keyAt: v = ( |\r
            | \r
            keyAt: v IfAbsent: [ error: 'value not found in collection' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         keyAt: v IfAbsent: a = ( |\r
            | \r
            do: [|:v2. :k| v = v2 ifTrue: [^ k]].\r
            a value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         last = ( |\r
            | \r
            lastIfAbsent: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         lastIfAbsent: noneBlk = ( |\r
            | \r
            at: lastKey IfAbsent: noneBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         lastKey = ( |\r
            | size pred).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'collection' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: substitution\\x7fComment: Replaces all non-overlapping occurrences of the\r
source subsequence in self with the destination\r
sequence.  When the source subsequence is empty,\r
the destination sequence is inserted at the start,\r
at the end, and between every element in self.\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         replace: old With: new = ( |\r
             dst.\r
             dstPos <- 0.\r
             oldEnds.\r
             oldStarts.\r
             srcPos <- 0.\r
            | \r
            "not optimal, but linear"\r
\r
            oldStarts: list copyRemoveAll.\r
            [srcPos  <=  (size - old size)]  whileTrue: [\r
              findSubstring: old \r
                 StartingAt: srcPos \r
                  IfPresent: [|:p| oldStarts addLast: p.\r
                                   srcPos: p + (1 max: old size)]\r
                   IfAbsent: [srcPos: size "no more matches: exit the loop"].\r
            ].\r
            oldStarts isEmpty ifTrue: [^ self].\r
\r
            dst: copySize: size + (oldStarts size * (new size - old size)).\r
            dstPos: oldStarts first.\r
            oldEnds: oldStarts copy.\r
            oldEnds removeFirst.\r
            oldEnds addLast: size.\r
            oldStarts with: oldEnds Do: [|:from. :to|\r
              new do: [|:x| dst at: dstPos Put: x.\r
                            dstPos: dstPos succ].\r
\r
              from + old size  upTo: to\r
                                 Do: [|:i| dst at: dstPos Put: at: i.\r
                                           dstPos: dstPos succ].\r
            ].\r
            dst).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: substitution\\x7fComment: Returns a copy of this collection, with any elements that\r
satisfy the conditionBlk replaced with the result of\r
running the replacementBlk.\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         replaceAllSatisfying: conditionBlk With: replacementBlk = ( |\r
             c.\r
            | \r
            c: copy.\r
            do: [|:v. :k|\r
              (conditionBlk value: v With: k) ifTrue: [\r
                c at: k Put: replacementBlk value: v With: k.\r
              ].\r
            ].\r
            c).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: substitution\\x7fComment: Removes the range [start...end) from this collection\r
and insert the specified new stuff in its place.\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         replaceFrom: start UpTo: end With: newStuff = ( |\r
             dst.\r
             dstPos.\r
            | \r
            dst: copySize: (size - (end - start)) + newStuff size.\r
            dstPos: start.\r
            newStuff do: [|:x| dst at: dstPos Put: x.\r
                               dstPos: dstPos succ].\r
            end upTo: size Do: [|:i| dst at: dstPos Put: at: i.\r
                                     dstPos: dstPos succ].\r
            dst).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reverseDo: b = ( |\r
            | \r
            isEmpty ifTrue: [^ self].  "An optim."\r
            lastKey downTo: firstKey Do: [|:i| b value: (at: i) With: i].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: copying\\x7fComment: Similar to python. Useful wrapper to copyFrom:UpTo:\r
\r
\\'hello\\' slice: 0 @ infinity ==> \\'hello\\'\r
\\'hello\\' slice: 1 @ 3 ==> \\'el\\'\r
\\'hello\\' slice: -2 @ -1 ==> \\'l\\'\r
\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         slice: aPair = ( |\r
             start.\r
             stop.\r
            | \r
            start: (aPair x < 0 ifTrue: [size + aPair x] False: [aPair x]).\r
            stop:  (aPair y < 0 ifTrue: [size + aPair y] False: [aPair y]).\r
            aPair y = infinity ifTrue: [stop: size].\r
            copyFrom: start UpTo: stop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: split and join\\x7fComment: Splits a sequence of items with seq into a list.\r
eg \\'hello\\' splitOn: \\'ll\\' ---> (\\'he\\' & \\'o\\') asList\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         splitOn: seq = ( |\r
             i.\r
             l.\r
             p.\r
            | \r
            l: list copyRemoveAll.\r
            l add: 0.\r
            i: 0.\r
            [i < size] whileTrue: [\r
              findSubstring: seq\r
                 StartingAt: i\r
                  IfPresent: [|:in| l add: in. i: in + 1]\r
                   IfAbsent: [i: size]].\r
            l add: size. \r
            p: sequence copyRemoveAll.\r
            p add: (copyFrom: 0 UpTo: (l at: 1)).\r
            i: 1.\r
            [i < (l size - 1)] whileTrue: [\r
              p add: (copyFrom: (l at: i) + seq size UpTo: (l at: i + 1)).\r
              i: i + 1].\r
            p).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: unit tests\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unitTests = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits indexable unitTests.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> 'parent' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits indexable unitTests parent.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         assert: b = ( |\r
            | \r
            b value ifFalse: [error: 'assertion failure']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         fail = ( |\r
            | assert: false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         run = ( |\r
            | \r
            testCopyWithoutPrefix.\r
            testCopyWithoutSuffix.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         testCopyWithoutPrefix = ( |\r
            | \r
            assert: ('abcdefghij' copyWithoutPrefix: '') = 'abcdefghij'.\r
            assert: ('abcdefghij' copyWithoutPrefix: 'a') = 'bcdefghij'.\r
            assert: ('abcdefghij' copyWithoutPrefix: 'abc') = 'defghij'.\r
            assert: ('abcdefghij' copyWithoutPrefix: 'bc') = 'abcdefghij'.\r
            assert: ('abcdefghij' copyWithoutPrefix: 'abcdefghij') = ''.\r
            assert: ('abcdefghij' copyWithoutPrefix: 'abcdefghijklm') = 'abcdefghij'.\r
            assert: ((1 & 2 & 3 & 4) asVector copyWithoutPrefix: (1 & 2) asVector) = (3 & 4) asVector.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         testCopyWithoutSuffix = ( |\r
            | \r
            assert: ('abcdefghij' copyWithoutSuffix: '') = 'abcdefghij'.\r
            assert: ('abcdefghij' copyWithoutSuffix: 'j') = 'abcdefghi'.\r
            assert: ('abcdefghij' copyWithoutSuffix: 'hij') = 'abcdefg'.\r
            assert: ('abcdefghij' copyWithoutSuffix: 'hi') = 'abcdefghij'.\r
            assert: ('abcdefghij' copyWithoutSuffix: 'abcdefghij') = ''.\r
            assert: ('abcdefghij' copyWithoutSuffix: 'xyzabcdefghij') = 'abcdefghij'.\r
            assert: ((1 & 2 & 3 & 4) asVector copyWithoutSuffix: (3 & 4) asVector) = (1 & 2) asVector.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         with: c Do: b = ( |\r
             i <- 0.\r
             last <- 0.\r
            | \r
            i: firstKey.\r
            last: lastKey.\r
            c do: [|:v. :k|\r
                i <= last ifFalse: [^ self].\r
                b value: (at: i) With: v With: i With: k.\r
                i: i succ.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         with: c ReverseDo: b = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 i <- 0.\r
                } \r
            | \r
            i: lastKey.\r
            c reverseDo: [|:v. :k| \r
                i >= firstKey ifFalse: [^self].\r
                b value: (at: i) With: v With: i With: k.\r
                i: i pred.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'indexable' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         withNonindexable: c Do: b = ( |\r
            | with: c Do: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mutableIndexable = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( |\r
             {} = 'Comment: writable and indexable\\x7fModuleInfo: Creator: traits mutableIndexable.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: concatenating\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         , c = ( |\r
             new.\r
             s1 <- 0.\r
             s2 <- 0.\r
            | \r
            s1: size.\r
            s2: c size.\r
            new: (copySize: s1 + s2).\r
            new copyRangeDstPos: s1 SrcArray: c SrcPos: 0 Len: s2 IfFail: [\r
                s2 do: [|:i| new at: i + s1 Put: (c at: i)].\r
            ].\r
            new).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: storing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k Put: v = ( |\r
            | \r
            at: k Put: v\r
                  IfAbsent: [| :k | error: k printString, ' is absent']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyContaining: c = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 k.\r
                }  {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: copySize: c size.\r
            k: firstKey.\r
            c do: [ | :v | r at: k Put: v. k: k succ ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySort = ( |\r
            | copy sort).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySortBy: cmp = ( |\r
            | copy sortBy: cmp).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: initializing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         fillFrom: c = ( |\r
            | with: c Do: [|:v1. :v2. :k1. :k2| at: k1 Put: v2]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: initializing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         fillWith: v = ( |\r
            | firstKey to: lastKey Do: [ |:k| at: k Put: v ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: storing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         first: e = ( |\r
            | at: firstKey Put: e).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: initializing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         interpolate: p From: v = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: copy.\r
            do: [|:e. :k. | r at: k Put: e interpolate: p From: v at: k].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: storing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         last: e = ( |\r
            | at: lastKey Put: e).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         mergeFirst: f Middle: m Last: l Into: dst By: cmp = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 in1.\r
                }  {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 in2.\r
                }  {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 out.\r
                }  {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 v1.\r
                }  {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 v2.\r
                } \r
            | \r
            in1:  f.\r
            in2:  m succ.\r
            out:  f.\r
            v1:   (at: in1).\r
            v2:   (at: in2).\r
            [(in1 <= m) && (in2 <= l)] whileTrue: [\r
                (cmp element: v2 Precedes: v1) ifTrue: [\r
                    "this comparison order preserves stability"\r
                    dst at: out Put: v2.\r
                    out: out succ.\r
                    in2: in2 succ.\r
                    in2 <= l ifTrue: [v2: (at: in2)].\r
                ] False: [\r
                    dst at: out Put: v1.\r
                    out: out succ.\r
                    in1: in1 succ.\r
                    in1 <= m ifTrue: [v1: (at: in1)].\r
                ].\r
            ].\r
            in1 to: m Do: [| :i | dst at: out Put: (at: i). out: out succ ].\r
            in2 to: l Do: [| :i | dst at: out Put: (at: i). out: out succ ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mergeSortFirst: first Count: count By: cmp = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 temp.\r
                } \r
            | \r
            "Sort using the mergesort algorithm. Mergesort is a\r
             worst-case O(NlogN) sorting algorithm that usually does\r
             only half as many comparisons than heapsort or quicksort."\r
\r
            "Details: recursively split the range to be sorted into two\r
             halves, mergesort each half, then merge the two halves together.\r
             An extra copy of the data is used as temporary storage and\r
             successive merge phases copy data back and forth between the\r
             receiver and this copy. The recursion is set up so that the\r
             final merge is performed into the receiver, culminating with\r
             the receiver being completely sorted."\r
\r
            "special check for sorting empty vector"\r
            (size = 0) && [(first = 0) && [count = 0]] ifTrue: [ ^ self ].\r
\r
            (first >= size) || [first < 0] ifTrue: [\r
              ^ error: 'first is outside vector bounds in mergeSort' ].\r
            0 > count ifTrue: [\r
              ^ error: 'negative count argument to mergeSort:First:Count:By:' ].\r
\r
            0 = count ifTrue: [ ^ self ].\r
\r
            temp: copy.\r
            mergeSortFirst: first Last: first + count pred\r
                       Src: temp Dst: self By: cmp.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         mergeSortFirst: f Last: l Src: src Dst: dst By: cmp = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 m.\r
                } \r
            | \r
            "Split the range to be sorted in half, sort each half, and\r
             merge the two half-ranges into dst."\r
            f = l ifTrue: [ ^ self ].\r
            m: (f + l) / 2.\r
            mergeSortFirst: f      Last: m Src: dst Dst: src By: cmp.\r
            mergeSortFirst: m succ Last: l Src: dst Dst: src By: cmp.\r
            src mergeFirst: f Middle: m Last: l Into: dst By: cmp).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'ModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'indexable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reverse = ( | {\r
                 'ModuleInfo: Module: indexable InitialContents: FollowSlot'\r
                \r
                 s.\r
                } \r
            | \r
            s: size pred.\r
            s < 0 ifTrue: [ ^self].\r
            firstKey to: lastKey / 2 Do: [| :i. t |\r
                t: at: i.\r
                at: i      Put: (at: s - i).\r
                at: s - i  Put: t.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sort = ( |\r
            | \r
            sortBy: ascendingOrder).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sortBy: cmp = ( |\r
            | \r
            "If empty, just return"\r
            isEmpty ifTrue: [^ self]. \r
            mergeSortFirst: 0 Count: size By: cmp).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableIndexable' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: indexable InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | \r
            case\r
              if: [isEmpty]  Then: [ collectionName, ' copy' ]\r
              If: [(reflect: first) isComplete not]  Then: [ fb value: 'first elem is not complete' ]\r
              Else: [ \r
                findFirst: [|:e| first !== e ] \r
                IfPresent: [ unkeyedStoreStringIfFail: fb]\r
                IfAbsent:  [ collectionName, ' copySize: ', size storeString,\r
                             '  FillingWith: ', \r
                                (first storeStringIfFail: [|:e| ^ fb value: 'first elem has no store string: ', e])\r
                ].\r
            ]).\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules indexable postFileIn\r
`;var ao=` 'Sun-$Revision: 30.12 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
        \r
         integer = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'integer' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'integer' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules integer.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integer' -> () From: ( | {\r
         'ModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integer' -> () From: ( | {\r
         'ModuleInfo: Module: integer InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integer' -> () From: ( | {\r
         'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integer' -> () From: ( | {\r
         'ModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.12 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integer' -> () From: ( | {\r
         'ModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- 'integerIteration\r
'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         integer = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'integer' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits integer.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: divide & round up.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /+ a = ( |\r
            | (+ a pred) / a).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: divide & round down.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /- a = ( |\r
            | \r
            (/= a) floor asInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: divide exactly.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /= a = ( |\r
            | (% a) = 0 ifTrue: [/ a] False: [asFloat /= a asFloat]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: divide & round. This tends to round up.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         /~ a = ( |\r
            | (+ a half) / a).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         absDigitListBase: base Do: blk = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 rem <- 0.\r
                } \r
            | \r
            rem: self.    "(*) see comment above"\r
            [0 != rem] whileTrue: [| q <- 0. |\r
                q: rem / base.\r
                blk value: rem - (q * base). "Faster than 'rem % base'."\r
                rem: q.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         as = ( |\r
            | asIfFail: [ error: 'not a valid object ID']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asCharacter = ( |\r
            | \r
            asCharacterIfFail: [ error: 'not a legal character' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asCharacterIfFail: block = ( |\r
            | '' characterFor: self IfFail: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asDigitList = ( |\r
            | asDigitList: 10).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asDigitList: base = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 digits.\r
                } \r
            | \r
            digits: list copyRemoveAll.\r
            digitListBase: base Do: [|:d| digits addFirst: d].\r
            digits).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asIfFail: block = ( |\r
            | _AsObjectIfFail: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asInteger = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asVector = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            r: vector copySize: self.\r
            do: [| :i | r at: i Put: i ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         binaryPrintString = ( |\r
            | printStringBase:  2).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ceil = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         decimalPrintString = ( |\r
            | printStringBase: 10).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         digitListBase: base Do: blk = ( |\r
            | \r
            "Iterate 'blk' over the digits in the receiver when expressed in\r
             base 'base'. The least significant digit is produced first."\r
            (2 > base) || [base != base asInteger] ifTrue: [\r
                ^ error: 'base must be an integer > 2'.\r
            ].\r
            absoluteValue absDigitListBase: base Do: blk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         even = ( |\r
            | ^ ( % 2) = 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         factorial = ( |\r
            | <= 1 ifTrue: 1 False: [ * predecessor factorial ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         factors = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 i <- 1.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 n <- 47.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            "Return list of prime factors in receiver."\r
            >= 1 ifFalse: [ error: 'factors not defined for non-pos int' ].\r
            n: self.\r
            r: list copyRemoveAll.\r
            [ n even ] whileTrue: [   r add: 2. n: n / 2. ].\r
            i: 3.\r
            [ n > 1  ] whileTrue: [\r
                (n % i) = 0 ifTrue: [ r add: i. n: n / i. ]\r
                             False: [ i: i + 2 ].\r
            ].\r
            ^ r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         fibonacci = ( |\r
            | \r
            <= 1 ifTrue: [ self ]\r
                  False: [ predecessor fibonacci + (- 2) fibonacci ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         floor = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         gcd: a = ( |\r
            | \r
            "Find greatest common divisor using Euclid's algorithm."\r
            ^ * sign gcdPositive: a * a sign).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         gcdExtended: a = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 aSign <- 1.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 g <- 47.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 selfSign <- 1.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 tmp.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 x <- 47.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 y <- 47.\r
                } \r
            | \r
            selfSign: sign.\r
            aSign:  a sign.\r
            tmp: absoluteValue gcdExtendedPositive: a absoluteValue.\r
            g: tmp x.\r
            x: tmp y x * selfSign.\r
            y: tmp y y * aSign. \r
            ^ g@(x@y)).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         gcdExtendedPositive: a = ( |\r
            | \r
            "Implementation of gcdExtended for non-negative integers."\r
            a = 0 ifTrue: [ ^ "self"@(1@0). ]\r
                   False: [ | g <- 47. x <- 47. y <- 47. tmp. | \r
                       tmp: a gcdExtended: % a. \r
                       g: tmp x.\r
                       x: tmp y y.\r
                       " use / instead of /- below:\r
                         ( /- rounds towards neg inf,\r
                           /  just does normal thing within type\r
                           Problem with /- is that it overflows\r
                           for integers bigger than max float -- dmu"\r
                       y: tmp y x - (( / a ) * x).\r
                       ^ g@(x@y).\r
                   ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         gcdPositive: a = ( |\r
            | \r
            "Implementation of gcd for positive receiver and arg."\r
            a = 0 ifTrue: [ ^ self. ]\r
                   False: [ ^ a gcdPositive: % a ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hexPrintString = ( |\r
            | printStringBase: 16).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         high16Bits = ( |\r
            | ( >> 16) && 16rffff).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         inverseMod: n = ( |\r
             g <- 47.\r
             tmp.\r
             x <- 47.\r
             y <- 47.\r
            | \r
            "Find multiplicative inverse of receiver modulo n using \r
             extended version of Euclid."\r
            tmp: gcdExtended: n.\r
            g: tmp x.   \r
            x: tmp y x.\r
            y: tmp y y.    "Now gcd = g = x*self + y*n."\r
            g > 1 ifTrue: [ \r
                error:   printString, ' does not have an inverse modulo ',\r
                       n printString.\r
            ].\r
            ^ x %+ n).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isPrime = ( |\r
            | \r
            "Deterministic test for primality. This test is slow for\r
             very big integers, but faster than the probabilistic test for\r
             moderate sized integers."\r
\r
            ( <= 1)   ifTrue: [ ^ false. ]. "First all the special cases."\r
            = 2       ifTrue: [ ^ true.  ].\r
            even      ifTrue: [ ^ false. ].\r
            = 3       ifTrue: [ ^ true.  ].\r
            (% 3) = 0 ifTrue: [ ^ false. ].\r
\r
            "Look for divisors; to save time avoid multiples of 2 and 3."\r
            5 to: squareRoot By: 6 Do: [ | :i | \r
                ( %    i   ) = 0 ifTrue: [ ^ false ].\r
                ( % (i + 2)) = 0 ifTrue: [ ^ false ].\r
            ].\r
            ^ true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91. Probabilistic (fast) test for primality. reps is the number\r
                 of iterations done. The probability of incorrectly returning \r
                 true (when the receiver is not a prime), is smaller than \r
                 1/4^reps. This assumes an ideal random number generator.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isPrime: reps = ( |\r
            | isPrime: reps Random: random copy).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isPrime: reps Random: rand = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 m <- 47.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 q <- 47.\r
                } \r
            | \r
            "The same as isPrime: reps, but caller supplies the random\r
             number generator rand."\r
\r
            <= 10000 ifTrue: [ ^ isPrime. ]. "Use deterministic method."\r
            "A higher cross over value should be preferred, but then it\r
             becomes a pain to test the following code, since the \r
             computations will overflow to very slow bigInt's."\r
\r
            even     ifTrue: [ ^ false. ].\r
\r
            "Faster to filter out non-primes if we first try finding\r
             small divisors."\r
            3 to: (3 * reps min: squareRoot) By: 2 Do: [ | :i | \r
                ( % i) = 0 ifTrue: [ ^ false ].\r
            ].\r
\r
            q: 0.      "Get rid of all even factors in self - 1."\r
            m: pred.\r
            [ m even ] whileTrue: [ m: m / 2.  q: q + 1. ].\r
            reps do: [ | b <- 47. c <- 47. |\r
                b: (rand integer: pred) + 1.\r
                (gcd: b) > 1 ifTrue: [ ^ false. ].\r
                c: b power: m Mod: self.\r
                c != 1 ifTrue: [\r
                    [ | :exit |\r
                        q do: [\r
                            c = pred ifTrue: [ exit value: true.]. \r
                            c: (c * c) % self.\r
                        ].\r
                        exit value: false.\r
                    ] loopExitValue ifFalse: [ ^ false. ].\r
                ].\r
            ].\r
            ^ true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         low16Bits = ( |\r
            | && 16rffff).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         nextPrime = ( |\r
            | \r
            "Return next prime number strictly bigger than receiver, \r
             using deterministic primality test."\r
            ^ nextPrimeTestingWith: [ | :i | i isPrime ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         nextPrime: n = ( |\r
            | \r
            "As nextPrime, but using probabilistic primality test with\r
             n iterations."\r
            ^ nextPrimeTestingWith: [ | :i | i isPrime: n]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         nextPrime: n Random: rand = ( |\r
            | \r
            "As nextPrime: n; caller supplies random number gen. rand."\r
            ^ nextPrimeTestingWith: [ | :i | i isPrime: n Random: rand]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         nextPrimeTestingWith: primetest = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 n <- 0.\r
                } \r
            | \r
            "Return next prime strictly bigger than receiver, using \r
             primetest (a block) for testing primality."\r
            <= 1 ifTrue: [ ^ 2. ].\r
            n: succ + odd asInteger.   " n = next odd integer."\r
            [primetest value: n]  whileFalse: [ n: n + 2. ].\r
            ^ n).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         octalPrintString = ( |\r
            | printStringBase:  8).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         odd = ( |\r
            | even not. "Not not even but even not!").\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'ModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'number' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         power: exp Mod: m = ( |\r
            | \r
            "Raise receiver to power exp calculating modulus m.\r
             Receiver must be integer, exp must be integer >= 0,\r
             m must be integer >= 1."\r
\r
             exp >= 0 ifFalse: [ error: 'Negative exp in power:Mod:' ].\r
             m   >= 1 ifFalse: [ error: 'Negative modulus in power:mod:' ].\r
             ^ exp reversePower: self Mod: m).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printString = ( |\r
            | decimalPrintString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringBase: base = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 chars.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 i <- 0.\r
                }  {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            "return the string representation of the integer in a given base"\r
            (base > 16) ifTrue: [ error: 'base for printing must <= 16' ].\r
            0 = self ifTrue: [^ '0'].\r
            chars: list copyRemoveAll.\r
            digitListBase: base Do: [|:d|\r
                chars addFirst: ('0123456789abcdef' at: d).\r
            ].\r
            0 > self ifTrue: [chars addFirst: '-'].\r
            r: (mutableString copySize: chars size).\r
            chars do: [|:ch| r at: i Put: ch. i: i + 1].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringBase: b PadWith: padChar ToSize: len = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 s.\r
                } \r
            | \r
            s: printStringBase: b.\r
            s size upTo: len Do: [ s: padChar, s ].\r
            s).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringPadWith0ToSize: len = ( |\r
            | \r
            printStringPadWith: '0' ToSize: len).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringPadWith: padChar ToSize: len = ( |\r
            | \r
            printStringBase: 10 PadWith: padChar ToSize: len).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringPrecision: p = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 s.\r
                } \r
            | \r
            s: printString.\r
            p > 0 ifTrue: [\r
                s: s, '.', (mutableString copySize: p FillingWith: '0' first).\r
            ].\r
            s).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reversePower: base = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 factor.\r
                } \r
            | \r
            "Raise to a power; receiver is exponent, argument is base"\r
            compare: 0\r
                IfLess:  [ factor: base inverse ]\r
                Equal:   [ ^ 1 ]\r
                Greater: [ factor: base ].\r
                ^ absoluteValue reversePowerNonNegative: factor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: Number theory functions, primes, divisors etc. Ole Agesen, 10/91.\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reversePower: a Mod: m = ( |\r
            | \r
            = 0 ifTrue: [ ^ 1 ].\r
            odd ifTrue: [ ^ ((pred reversePower: a Mod: m) * a)   %+ m ].\r
                          ^  (half reversePower: a Mod: m) square %+ m).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reversePowerNonNegative: base = ( |\r
            | \r
            "As reversePower, but assumes receiver is non-negative. Much \r
             faster than simple loop we used to have. Ole Agesen, 10/12/91."\r
            = 0 ifTrue: [ ^ 1 ].\r
            odd ifTrue: [ ^ (pred reversePowerNonNegative: base) * base ].\r
                          ^ (half reversePowerNonNegative: base) square).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         round = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         shortIfPossibleHexPrintString = ( |\r
            | \r
            shortIfPossibleHexPrintStringPrefix: '16r').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         shortIfPossibleHexPrintStringPrefix: pre = ( |\r
             a.\r
            | \r
            a: absoluteValue.\r
            a <= 9\r
              ifTrue: [ ^ printString ].\r
            (< 0 ifTrue: '-' False: ''), pre, a hexPrintString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: functions\\x7fCategory: numberTheory\\x7fComment: used by square root routine\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         squareRootPrecision = 1.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: integer InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         truncate = ( |\r
            | self).\r
        } | ) \r
\r
\r
\r
 '-- Sub parts'\r
\r
 bootstrap read: 'integerIteration' From: 'core'\r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules integer postFileIn\r
`;var no=` '$Revision: 30.2 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: integerIteration InitialContents: FollowSlot'\r
        \r
         integerIteration = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules integerIteration.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () From: ( | {\r
         'ModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () From: ( | {\r
         'ModuleInfo: Module: integerIteration InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () From: ( | {\r
         'ModuleInfo: Module: integerIteration InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
" bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () From: ( | {\r
         'ModuleInfo: Module: integerIteration InitialContents: FollowSlot'\r
        \r
         postFileIn = ( |\r
            | resend.postFileIn).\r
        } | ) "\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () From: ( | {\r
         'ModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- '$Revision: 30.2 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'integerIteration' -> () From: ( | {\r
         'ModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         do: block = ( |\r
            | 0    to: pred By:  1 Do: block. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         downTo: end By: step Do: block = ( |\r
            | to: end By: step negate Do: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         downTo: end Do: block = ( |\r
            | to: end By: -1 Do: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fComment: Evaluate eb for [0, self).\r
If true is returned, evaluate fb with the element and index,\r
and return the result.  Otherwise, evaluate \`fail\\' and return\r
the result.\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         findFirst: eb IfPresent: fb IfAbsent: fail = ( |\r
            | \r
            do: [|:v. :k|\r
                (eb value: v With: k) ifTrue: [^fb value: v With: k].\r
            ].\r
            fail value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reverseDo: block = ( |\r
            | pred to: 0    By: -1 Do: block. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         to: end BinarySearchBySignOf: directionBlock IfAbsent: ab = ( |\r
             b <- 0.\r
             t <- 10.\r
            | \r
            b: self.\r
            t: end.\r
            [b <= t] whileTrue: [| m <- 5. |\r
                "invariant: if it exists, the answer lies in [b, t], and b <= t"\r
                m: (b + t) / 2.\r
                0 compare: (directionBlock value: m)\r
                   IfLess: [b: m succ]\r
                    Equal: [^ m]\r
                  Greater: [t: m pred].\r
            ].\r
            ab value: b With: t).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fComment: iterate from receiver to end by step intervals, passing in\r
	 the value to the block and executing the block each time\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         to: end By: step Do: block = ( |\r
            | \r
            0 < step ifTrue: [ ^ to: end ByPositive: step Do: block ].\r
            0 > step ifTrue: [ ^ to: end ByNegative: step Do: block ].\r
            error: 'step is zero in to:By:Do: loop').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         to: end ByNegative: step Do: block = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 i.\r
                } \r
            | \r
            i: self.\r
            [ i >= end ] whileTrue: [\r
                block value: i With: i.\r
                i: i + step. ].\r
            nil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         to: end ByPositive: step Do: block = ( | {\r
                 'ModuleInfo: Module: integer InitialContents: FollowSlot'\r
                \r
                 i.\r
                } \r
            | \r
            i: self.\r
            [ i <= end ] whileTrue: [\r
                block value: i With: i.\r
                i: i + step. ].\r
            nil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         to: end Do: block = ( |\r
            | to: end  By: 1 Do: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         upTo: end By: step Do: block = ( |\r
            | \r
            to: end predecessor By: step Do: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'integer' -> () From: ( | {\r
         'Category: iteration\\x7fModuleInfo: Module: integerIteration InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         upTo: end Do: block = ( |\r
            | to: end predecessor Do: block).\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules integerIteration postFileIn\r
`;var uo=` 'Sun-$Revision: 30.11 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: ordered\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         link = bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'link' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals link.\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'link' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         next <- bootstrap stub -> 'globals' -> 'link' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: ordered\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         link = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'link' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits link.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'link' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'link' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'link' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prev <- bootstrap stub -> 'globals' -> 'link' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'link' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         value <- 'no value'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: ordered\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         list = bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'list' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals list.\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: ordered\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         list = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'list' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits list.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'list' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototype = ( |\r
            | \r
            list).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         rep <- bootstrap stub -> 'globals' -> 'link' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: publicReadPrivateWrite'\r
        \r
         size <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot'\r
        \r
         list = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules list.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot'\r
        \r
         myComment <- 'Circular, doubly-linked list.\\"\r
            \\"and Link nodes of the list.\\"\r
            \\"None of the link code trucks in value slots; it trucks only in prev and next\\'s.'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot'\r
        \r
         postFileIn = ( | | 'postFileIn').\r
        } | )\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.11 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- 'sortedList\r
'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addNextLink: lnk = ( |\r
            | \r
            lnk next: next.\r
            next prev: lnk.\r
            lnk prev: self.\r
            next: lnk.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addPrevLink: lnk = ( |\r
            | \r
            lnk prev: prev.\r
            prev next: lnk.\r
            lnk next: self.\r
            prev: lnk.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doLinks: b = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 head.\r
                }  {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 lnk.\r
                } \r
            | \r
            head: next prev.\r
            lnk: next.\r
            [head == lnk] whileFalse: [ | saveNextToPermitRemoving |\r
                saveNextToPermitRemoving: lnk next.\r
                b value: lnk.\r
                lnk: saveNextToPermitRemoving.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: iteratingWithEnds\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doLinksFirst: f Middle: m Last: lst IfEmpty: mt = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 head.\r
                }  {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 lnk.\r
                } \r
            | \r
            isEmpty ifTrue: [^mt value].\r
            head: next prev.\r
            lnk: next.\r
            f value: lnk.\r
            lnk: lnk next.\r
            head == lnk ifTrue: [^self].\r
            [lnk = prev] whileFalse: [m value: lnk.  lnk: lnk next].\r
            lst value: prev.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         findFirstLink: b IfPresent: found IfAbsent: fail = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 i <- 0.\r
                } \r
            | \r
            doLinks: [|:lnk|\r
                (b value: lnk) ifTrue: [^found value: lnk With: i].\r
                i: i succ.\r
            ].\r
            fail value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         firstLink = ( |\r
            | \r
            isEmpty ifTrue: [error: 'first is absent'].\r
            next).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isEmpty = ( |\r
            | == next).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         lastLink = ( |\r
            | \r
            isEmpty ifTrue: [error: 'last is absent'].\r
            prev).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         remove = ( |\r
            | \r
            isEmpty ifTrue: [^error: 'cannot remove from an empty list'].\r
            prev next: next.\r
            next prev: prev.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeAll = ( |\r
            | next: self.  prev: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeFirstLink = ( |\r
            | next remove).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeLastLink = ( |\r
            | prev remove).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reverseDoLinks: b = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 head.\r
                }  {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 lnk.\r
                } \r
            | \r
            head: next prev.\r
            lnk: prev.\r
            [head == lnk] whileFalse: [ | savePrevToPermitRemoving |\r
                savePrevToPermitRemoving: lnk prev.\r
                b value: lnk.\r
                lnk: savePrevToPermitRemoving.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         withLinks: x Do: b = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 head.\r
                }  {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 lnk.\r
                } \r
            | \r
            head: next prev.\r
            lnk: next.\r
            x do: [|:v. :k.  saveNextToPermitRemoving. |\r
                head == lnk ifTrue: [^self].\r
                saveNextToPermitRemoving: lnk next.\r
                b value: lnk With: v With: lnk With: k.\r
                lnk: saveNextToPermitRemoving.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'link' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         withLinks: x ReverseDo: b = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 head.\r
                }  {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 lnk.\r
                } \r
            | \r
            head: next prev.\r
            lnk: prev.\r
            x reverseDo: [|:v. :k.  savePrevToPermitRemoving.  |\r
                head == lnk ifTrue: [^self].\r
                savePrevToPermitRemoving: lnk prev.\r
                b value: lnk With: v With: lnk With: k.\r
                lnk: savePrevToPermitRemoving.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         add: elem = ( |\r
            | addLast: elem).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         add: v WithKey: k = ( |\r
            | add: v).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addAll: c = ( |\r
            | \r
            c do: [ | :v | add: v ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addAllFirst: c = ( |\r
            | c reverseDo: [ | :v | addFirst: v ]. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addFirst: elem = ( |\r
            | \r
            size: size + 1.\r
            rep addNextLink: link copy value: elem.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addLast: elem = ( |\r
            | \r
            size: size + 1.\r
            rep addPrevLink: link copy value: elem.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: coercing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asList = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: i IfAbsent: b = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 count <- 0.\r
                } \r
            | \r
            do: [ | :v |\r
                count = i ifTrue: [ ^ v ].\r
                count: count succ.\r
            ].\r
            b value: i).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'list'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( | {\r
                 'ModuleInfo: Module: list InitialContents: FollowSlot'\r
                \r
                 new.\r
                } \r
            | \r
            new: copyRemoveAll.\r
            do: [|:v| new addLast: v].\r
            new).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRemoveAll = ( |\r
            | (clone rep: rep copy) removeAll).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         do: block = ( |\r
            | \r
            rep doLinks: [|:lnk| block value: lnk value With: lnk value].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: iterating\\x7fComment: Dave thinks the reason for implementing both \\'do:\\' and\r
           \\'doFirst:Middle:Last:IfEmpty:\\' here may be efficiency.\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         doFirst: f Middle: m Last: lst IfEmpty: mt = ( |\r
            | \r
            rep doLinksFirst:  [|:ln| f value: ln value With: ln value]\r
                   Middle: [|:ln| m value: ln value With: ln value]\r
                   Last:   [|:ln| lst value: ln value With: ln value]\r
                   IfEmpty: mt.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         filterBy: filterBlock = ( |\r
            | \r
            rep doLinks: [ |:lnk|\r
                (filterBlock value: lnk value) ifFalse: [\r
                    lnk remove.\r
                    size: size pred.\r
                ].\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         first = ( |\r
            | rep firstLink value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         first: v = ( |\r
            | rep firstLink value: v.  self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         firstLinkFor: elem IfPresent: presentBlock IfAbsent: absentBlock = ( |\r
            | \r
            firstLinkSatisfying: [|:lnk| elem == lnk value]\r
                      IfPresent: presentBlock\r
                       IfAbsent: absentBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         firstLinkSatisfying: conditionBlock IfPresent: presentBlock IfAbsent: absentBlock = ( |\r
            | \r
            rep doLinks: [ | :lnk | \r
                (conditionBlock value: lnk) ifTrue: [ ^ presentBlock value: lnk ].\r
            ].\r
            absentBlock value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | first hash ^^ last hash ^^ size hash).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: inserting\\x7fComment: Inserts the specified element after the first\r
element in the list satisfying the condition\r
block (or calls the IfAbsent: block if no such\r
element is found). -- Adam, 5/06\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         insert: x AfterElementSatisfying: blk IfAbsent: aBlk = ( |\r
            | \r
            firstLinkSatisfying: [|:lnk| blk value: lnk value]\r
                      IfPresent: [|:lnk| size: size + 1.\r
                                         lnk addNextLink: link copy value: x.\r
                                         self]\r
                       IfAbsent: aBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: inserting\\x7fComment: Inserts the specified element before the first\r
element in the list satisfying the condition\r
block (or calls the IfAbsent: block if no such\r
element is found). -- Adam, 5/06\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         insert: x BeforeElementSatisfying: blk IfAbsent: aBlk = ( |\r
            | \r
            firstLinkSatisfying: [|:lnk| blk value: lnk value]\r
                      IfPresent: [|:lnk| size: size + 1.\r
                                         lnk addPrevLink: link copy value: x.\r
                                         self]\r
                       IfAbsent: aBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: inserting\\x7fComment: Inserts the specified elements after the first\r
element in the list satisfying the condition\r
block (or calls the IfAbsent: block if no such\r
element is found). -- Adam, 5/06\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         insertAll: c AfterElementSatisfying: blk IfAbsent: aBlk = ( |\r
            | \r
            firstLinkSatisfying: [|:lnk| blk value: lnk value]\r
                      IfPresent: [|:lnk. newLink. linkToInsertAt|\r
                                  size: size + c size.\r
                                  linkToInsertAt: lnk.\r
                                  c do: [|:x| newLink: link copy value: x.\r
                                              linkToInsertAt addNextLink: newLink.\r
                                              linkToInsertAt: newLink].\r
                                  self]\r
                       IfAbsent: aBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: inserting\\x7fComment: Inserts the specified elements before the first\r
element in the list satisfying the condition\r
block (or calls the IfAbsent: block if no such\r
element is found). -- Adam, 5/06\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         insertAll: c BeforeElementSatisfying: blk IfAbsent: aBlk = ( |\r
            | \r
            firstLinkSatisfying: [|:lnk| blk value: lnk value]\r
                      IfPresent: [|:lnk| size: size + c size.\r
                                         c do: [|:x| lnk addPrevLink: link copy value: x].\r
                                         self]\r
                       IfAbsent: aBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isEmpty = ( |\r
            | rep isEmpty).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isOrdered = bootstrap stub -> 'globals' -> 'true' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         last = ( |\r
            | rep lastLink  value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         last: v = ( |\r
            | rep  lastLink value: v.  self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mapBy: eb = ( |\r
            | \r
            rep doLinks: [|:lnk| lnk value: (eb value: lnk value)].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'ModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'collection' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         remove: elem IfAbsent: block = ( |\r
            | \r
            firstLinkFor: elem\r
               IfPresent: [|:lnk| lnk remove.\r
                                  ^ size: size pred]\r
                IfAbsent: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeAll = ( |\r
            | size: 0. rep removeAll. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeFirst = ( |\r
            | size: size - 1. rep removeFirstLink value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeFirstIfAbsent: ab = ( |\r
            | \r
            isEmpty ifTrue: ab False: [removeFirst]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeLast = ( |\r
            | size: size - 1. rep removeLastLink  value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeLastIfAbsent: ab = ( |\r
            | \r
            isEmpty ifTrue: ab False: [removeLast]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reverseDo: block = ( |\r
            | \r
            rep reverseDoLinks: [|:lnk| block value: lnk value With: lnk value].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         with: x Do: b = ( |\r
            | \r
            rep withLinks: x Do: [|:v1. :v2. :k1. :k2|\r
                b value: v1 value With: v2 With: k1 value With: k2].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'list' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: list InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         with: x ReverseDo: b = ( |\r
            | \r
            rep withLinks: x ReverseDo: [|:v1. :v2. :k1. :k2|\r
                b value: v1 value With: v2 With: k1 value With: k2].\r
            self).\r
        } | ) \r
\r
\r
\r
 '-- Sub parts'\r
\r
 bootstrap read: 'sortedList' From: 'core'\r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules list postFileIn\r
`;var bo=` 'Sun-$Revision: 30.8 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: comparing\\x7fCategory: to nil\\x7fModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifNil: b = ( |\r
            | \r
            ifNil: b IfNotNil: [self]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: comparing\\x7fCategory: to nil\\x7fModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifNil: nilBlk IfNotNil: notNilBlk = ( |\r
            | notNilBlk value: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: comparing\\x7fCategory: to nil\\x7fModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifNotNil: b = ( |\r
            | \r
            ifNil: [self] IfNotNil: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: comparing\\x7fCategory: to nil\\x7fModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifNotNil: notNilBlk IfNil: nilBlk = ( |\r
            | \r
            ifNil: nilBlk IfNotNil: notNilBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: comparing\\x7fCategory: to nil\\x7fModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isNil = ( |\r
            | ifNil: true IfNotNil: false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'defaultBehavior' -> () From: ( | {\r
         'Category: comparing\\x7fCategory: to nil\\x7fModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isNotNil = ( |\r
            | isNil not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot'\r
        \r
         nil = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'nil' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'nil' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules nil.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
" bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) "\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.8 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'nil' -> () From: ( | {\r
         'Category: comparing to nil\\x7fModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ifNil: nilBlk IfNotNil: notNilBlk = ( |\r
            | \r
            nilBlk value: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'oddball' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | 'nil').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'nil' -> () From: ( | {\r
         'ModuleInfo: Module: nil InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringNeeds = bootstrap stub -> 'globals' -> 'nil' -> ().\r
        } | ) \r
\r
 '-- Side effects'\r
\r
 globals modules nil postFileIn\r
`;var fo=` 'Sun-$Revision: 30.14 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: number InitialContents: FollowSlot'\r
        \r
         number = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'number' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'number' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules number.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'number' -> () From: ( | {\r
         'ModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'number' -> () From: ( | {\r
         'ModuleInfo: Module: number InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'number' -> () From: ( | {\r
         'ModuleInfo: Module: number InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'number' -> () From: ( | {\r
         'ModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.14 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'number' -> () From: ( | {\r
         'ModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         number = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'number' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits number.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: Like modulus, but always returns\r
a positive result (for a positive divisor).\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         %+ a = ( |\r
             r.\r
            | \r
            r: % a.\r
            r >= 0  ifTrue: r False: [a absoluteValue + r]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         absoluteValue = ( |\r
            | >= zero ifTrue: [ self ] False: [ negate ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fCategory: time arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         addTime: t = ( |\r
            | t addMsec: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asBoolean = ( |\r
            | != zero).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSmallInteger = ( |\r
            | \r
            asSmallIntegerIfFail: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSmallIntegerIfPossible = ( |\r
            | asSmallIntegerIfFail: [self]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: shortcuts\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         double = ( |\r
            | * two).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: shortcuts\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         half = ( |\r
            | / two).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         interpolate: p From: x = ( |\r
            | \r
            "the following is an optimization that avoids coercions. Old version:\r
                     ^ interpolate: p From: x = ((* (1.0 - p)) + (x * p))."\r
            (asFloat * (1.0 - p asFloat)) + (x asFloat * p asFloat)).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         inverse = ( |\r
            | 1.0 /= asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fComment: Find the smallest non-negative integer m s.t. (power: m) <= a.\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         log: a = ( | {\r
                 'ModuleInfo: Module: number InitialContents: FollowSlot'\r
                \r
                 e <- 1.\r
                }  {\r
                 'ModuleInfo: Module: number InitialContents: FollowSlot'\r
                \r
                 m <- 0.\r
                } \r
            | \r
            a <= zero ifTrue: [ error: 'log: negative or zero argument'. ].\r
            <= one    ifTrue: [ error: 'log: receiver <= 1'. ].\r
            [ e <= a ] whileTrue: [ e: * e.   m: m +1. ].\r
            ^ m - 1).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         logBase: b = ( |\r
            | \r
            naturalLog /= b naturalLog).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         max: x = ( |\r
            | > x ifTrue: self False: x).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mean: x = ( |\r
            | ( + x) /~ two).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         min: x = ( |\r
            | < x ifTrue: self False: x).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         negate = ( |\r
            | zero - self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: children\\x7fComment: for efficiency (avoid conversions)\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         one = 1.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'ModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'orderedOddball' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fComment: raise receiver to the a\\'th power\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         power: a = ( |\r
            | a reversePower: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         pred = ( |\r
            | predecessor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         predecessor = ( |\r
            | - one).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fComment: a simple recursion benchmark\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         recur = ( |\r
            | > 0 ifTrue: [ pred recur.  pred recur. ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         roundDownTo: modulus = ( |\r
            | \r
            (/- modulus) * modulus).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         roundUpTo: modulus = ( |\r
            | \r
            (/+ modulus) * modulus).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sign = ( |\r
            | compare: zero IfLess: -1 Equal: 0 Greater: 1).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         square = ( |\r
            | * self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: benchmarks\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         squeakBenchFib = ( |\r
            | \r
             "Handy send-heavy benchmark"\r
            "(result // seconds to run) = approx calls per second"\r
            " | r t |\r
              t _ Time millisecondsToRun: [r _ 26 benchFib].\r
              (r * 1000) // t"\r
            "138000 on a Mac 8100/100"\r
             < 2\r
                    ifTrue: [1] \r
                      False: [( - 1) squeakBenchFib + ( - 2) squeakBenchFib]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: benchmarks\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         squeakSieveBench = ( |\r
             count.\r
             size = 8190.\r
            | \r
            "Handy bytecode-heavy benchmark"\r
            "(500000 // time to run) = approx bytecodes per second"\r
            "5000000 // (Time millisecondsToRun: [10 benchmark]) * 1000"\r
            "3059000 on a Mac 8100/100"\r
            1 to: self Do:\r
              [|:iter. flags |\r
               count: 0.\r
               flags: vector copySize: size succ FillingWith: true.\r
               1 to: size Do:\r
                 [|:i. |\r
                  (flags at: i) ifTrue:\r
                     [ |prime. k|\r
                       prime: i+1.\r
                       k: i + prime.\r
                       [k <= size] whileTrue:\r
                           [ flags at: k Put: false.\r
                             k: k + prime].\r
                       count: count + 1]]].\r
            count).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: filing out\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | printString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fCategory: time arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subtractTime: t = ( |\r
            | t subtractMsec: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         succ = ( |\r
            | successor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         successor = ( |\r
            | + one).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sumFrom: start To: end = ( | {\r
                 'ModuleInfo: Module: number InitialContents: FollowSlot'\r
                \r
                 sum.\r
                } \r
            | \r
            sum: self.\r
            start to: end Do: [ | :i | sum: sum + i ].\r
            sum).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: functions\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sumTo: end = ( | {\r
                 'ModuleInfo: Module: number InitialContents: FollowSlot'\r
                \r
                 sum <- 0.\r
                } \r
            | \r
            to: end Do: [ | :i | sum: sum + i ].\r
            sum).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: benchmarks\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         tinySqueakBenchmarks = ( |\r
             n1 <- 1.\r
             n2.\r
             r.\r
             t1.\r
             t2.\r
            | \r
                   "Report the results of running the two tiny Squeak benchmarks.\r
                   ar 9/10/1999: Adjusted to run at least 1 sec to get more stable results"\r
                   "0 tinySqueakBenchmarks"\r
            "Squeak:"\r
                   "On a 600MHz iBook:  59095106 bytecodes/sec; 1841680 sends/sec"\r
                   "On a 292 MHz G3 Mac: 22727272 bytecodes/sec; 984169 sends/sec"\r
                   "On a 400 MHz PII/Win98:  18028169 bytecodes/sec; 1081272 sends/sec"\r
\r
                   [t1:  [n1 squeakSieveBench] realTime.\r
                    t1 < 1000] whileTrue:[n1: n1 * 2]. "Note: #benchmark's runtime is about O(n)"\r
\r
                   n2: 28.\r
                   [t2: [r: n2 squeakBenchFib] realTime.\r
                   t2 < 1000] whileTrue:[n2: n2 + 1]. \r
                   "Note: #benchFib's runtime is about O(k^n),\r
                           where k is the golden number = (1 + 5 sqrt) / 2 = 1.618...."\r
\r
                   (((n1 * 500000) / 1000) / t1) printString, ' Mbytecodes/sec; ',\r
                     ((r / 1000) / t2) printString, ' Msends/sec').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: children\\x7fComment: for efficiency (avoid conversions)\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         two = 2.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'number' -> () From: ( | {\r
         'Category: children\\x7fComment: for efficiency (avoid conversions)\\x7fModuleInfo: Module: number InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         zero = 0.\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules number postFileIn\r
`;var po=` 'Sun-$Revision: 30.7 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         rootTraits = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'rootTraits' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'rootTraits' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules rootTraits.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'rootTraits' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'rootTraits' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'rootTraits' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'rootTraits' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.7 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'rootTraits' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> () From: ( | {\r
         'Category: standard\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         clonable = bootstrap setObjectAnnotationOf: bootstrap stub -> 'mixins' -> 'clonable' -> () From: ( |\r
             {} = 'Comment: This is the traits for ordinary objects. Ordinary objects\r
    are mutable and can be copied (cloned). A child should provide\r
    a methods for = and hash if the child is to be stored in a set\r
    or used as the key of a dictionary; the default is for objects to be\r
    compared and hashed using object identity.\\x7fModuleInfo: Creator: mixins clonable.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'clonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | clone).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> () From: ( | {\r
         'Category: standard\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         identity = bootstrap setObjectAnnotationOf: bootstrap stub -> 'mixins' -> 'identity' -> () From: ( |\r
             {} = 'Comment: This mixin behavior says that a = b if and only if a and b are the same\r
    object. This behavior is appropriate for unique objects like small integers,\r
    true, and false.\r
    The messages = and hash are closely related; if one is defined the other\r
    should be, too. This allows the defining object to be stored in\r
    hashtable-based sets and dictionaries.  The following should hold:\r
\r
      (a == b) implies (a = b)\r
      (a = b)  implies (a hash = b hash)\r
\r
    but\r
\r
      (a hash = b hash) does not necessarily imply (a = b).\\x7fModuleInfo: Creator: mixins identity.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'identity' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = x = ( |\r
            | == x).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'identity' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | identityHash).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> () From: ( | {\r
         'Category: standard\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         oddball = bootstrap setObjectAnnotationOf: bootstrap stub -> 'mixins' -> 'oddball' -> () From: ( |\r
             {} = 'Comment: This is the traits for one-of-a-kind objects, such as the object\r
    true. An oddball responds to the copy message by returning itself\r
    and responds to = and hash using identity behavior. Most oddball\r
    objects are accessible by a path originating from the globals\r
    slot of the lobby.\\x7fModuleInfo: Creator: mixins oddball.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'oddball' -> () From: ( | {\r
         'Comment: return the receiver, not a copy\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> () From: ( | {\r
         'Category: standard\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         ordered = bootstrap setObjectAnnotationOf: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( |\r
             {} = 'Comment: Mixin for objects that wish to provide less-than\\x7fModuleInfo: Creator: mixins ordered.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         <= x = ( |\r
            | (x < self) not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         > x = ( |\r
            | ( <= x ) not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         >= x = ( |\r
            | ( <  x ) not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         compare: x IfLess: lb Equal: eb Greater: gb = ( |\r
            | \r
            = x ifTrue: eb False: [ < x ifTrue: lb False: gb ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         descendantResponsibilities = bootstrap setObjectAnnotationOf: bootstrap stub -> 'mixins' -> 'ordered' -> 'descendantResponsibilities' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: mixins ordered descendantResponsibilities.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> 'descendantResponsibilities' -> () From: ( | {\r
         'Comment: The following methods must be implemented by a descendant.\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         < x = ( |\r
            | \r
            'child must implement: "<"\r
             and the binary comparisons will automaticaly work.\r
             (as well as compare:...)\r
             Also to double-dispatch, the child needs to double-dispatch on\r
             "<".  As an optimization, the child may implement other\r
             comparison ops as well').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> 'descendantResponsibilities' -> () From: ( | {\r
         'Comment: The following methods must be implemented by a descendant.\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = x = ( |\r
            | 'Am I equal to x?(can mixin mixins identity if desired)').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> 'descendantResponsibilities' -> () From: ( | {\r
         'Comment: The following methods must be implemented by a descendant.\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | \r
            'Answer a smallInt such that x = y implies x hash = y hash\r
             (can mixin mixins identity if desired) ').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         max: x = ( |\r
            | \r
            > x ifTrue: [self] False: [x]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'ordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         min: x = ( |\r
            | \r
            < x ifTrue: [self] False: [x]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> () From: ( | {\r
         'Category: standard\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         unordered = bootstrap setObjectAnnotationOf: bootstrap stub -> 'mixins' -> 'unordered' -> () From: ( |\r
             {} = 'Comment: Mixin for objects that have no notion of less-than\\x7fModuleInfo: Creator: mixins unordered.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'unordered' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         descendantResponsibilities = bootstrap setObjectAnnotationOf: bootstrap stub -> 'mixins' -> 'unordered' -> 'descendantResponsibilities' -> () From: ( |\r
             {} = 'Comment: The following methods must be implemented by a descendant.\\x7fModuleInfo: Creator: mixins unordered descendantResponsibilities.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'unordered' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = x = ( |\r
            | 'Am I equal to x?(can mixin mixins identity if desired)').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'mixins' -> 'unordered' -> 'descendantResponsibilities' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | \r
            'Answer a smallInt such that x = y implies x hash = y hash\r
             (can mixin mixins identity if desired) ').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: system\\x7fCategory: roots\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         clonable = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'clonable' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits clonable.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'clonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         cloning* = bootstrap stub -> 'mixins' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'clonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         comparing* = bootstrap stub -> 'mixins' -> 'identity' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'clonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         ordering* = bootstrap stub -> 'mixins' -> 'unordered' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'clonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'lobby' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: system\\x7fCategory: roots\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         oddball = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'oddball' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits oddball.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'oddball' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         cloning* = bootstrap stub -> 'mixins' -> 'oddball' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'oddball' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         comparing* = bootstrap stub -> 'mixins' -> 'identity' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'oddball' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         ordering* = bootstrap stub -> 'mixins' -> 'unordered' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'oddball' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'lobby' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: system\\x7fCategory: roots\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         orderedClonable = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'orderedClonable' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits orderedClonable.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'orderedClonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         cloning* = bootstrap stub -> 'mixins' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'orderedClonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         ordering* = bootstrap stub -> 'mixins' -> 'ordered' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'orderedClonable' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'lobby' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: system\\x7fCategory: roots\\x7fModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         orderedOddball = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'orderedOddball' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits orderedOddball.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'orderedOddball' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         cloning* = bootstrap stub -> 'mixins' -> 'oddball' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'orderedOddball' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot'\r
        \r
         ordering* = bootstrap stub -> 'mixins' -> 'ordered' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'orderedOddball' -> () From: ( | {\r
         'ModuleInfo: Module: rootTraits InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'lobby' -> ().\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules rootTraits postFileIn\r
`;var co=` 'Sun-$Revision: 30.19 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: sets\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         set = bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'set' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals set.\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: markers\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         emptyMarker = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> 'emptyMarker' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits hashTableSetOrDictionary emptyMarker.\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         emptyMarker = bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> 'emptyMarker' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'Comment: When size reaches this, we double # buckets.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: publicReadPrivateWrite'\r
        \r
         highMark <- 3.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'Comment: When size reaches this, we halve # buckets.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: publicReadPrivateWrite'\r
        \r
         lowMark <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'Comment: Never shrink below this number of buckets.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minBuckets <- 4.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: InitializeToExpression: ( vector _Clone: 4 Filler: bootstrap stub -> \\'globals\\'-> \\'set\\' -> \\'emptyMarker\\' -> () )\\x7fVisibility: private'\r
        \r
         myKeys <-  vector _Clone: 4 Filler: bootstrap stub -> 'globals'-> 'set' -> 'emptyMarker' -> () .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: hash table based\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         set = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'set' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits set.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'set' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototype = ( |\r
            | \r
            set).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: markers\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         removedMarker = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> 'removedMarker' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits hashTableSetOrDictionary removedMarker.\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         removedMarker = bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> 'removedMarker' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: safety mixins\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafeMixin = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'unsafeMixin' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits abstractSetOrDictionary unsafeMixin.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         safety* = bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'unsafeMixin' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: publicReadPrivateWrite'\r
        \r
         size <- 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: abstract\\x7fComment: representation-indep\r
set\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         abstractSet = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits abstractSet.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = x = ( |\r
            | x equalsSet: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         add: k = ( |\r
            | at: k Put: k).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         add: v WithKey: k = ( |\r
            | add: v).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addAll: c = ( |\r
            | c do: [ | :v | add: v ]. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         equalsSet: s = ( |\r
            | sync: [unsafe_equalsSet: s]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fComment: If v is absent, add v to the set, and invoke absentActionBlock with v.\r
-- Adam, 6/05\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         if: v IsAbsentAddAndDo: absentActionBlock = ( |\r
            | \r
            if: v IsPresentDo: [] IfAbsentAddAndDo: absentActionBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fComment: If this set contains v, invoke presentActionBlock with v.\r
If v is absent, add v to the set, and invoke absentActionBlock with v.\r
-- Adam, 6/05\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         if: v IsPresentDo: presentActionBlock IfAbsentAddAndDo: absentActionBlock = ( |\r
            | \r
                     if: v\r
            IsPresentDo: presentActionBlock\r
            IfAbsentPut: [v]\r
                  AndDo: absentActionBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mapBy: eb = ( | {\r
                 'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
                \r
                 c.\r
                } \r
            | c: copy. removeAll. c mapBy: eb Into: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: searching\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         occurrencesOf: v = ( |\r
            | (includesKey: v) ifTrue: 1 False: 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: abstract\\x7fComment: implementation-independant\r
set or dictionary behavior -- dmu 2/97\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         abstractSetOrDictionary = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits abstractSetOrDictionary.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | \r
            "Sort the elements for preserving the storestring fixpoint"\r
            unkeyedStoreStringIfFail: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_equalsSet: s = ( |\r
            | \r
            == s ifTrue: [^true].   "optimization"\r
            size = s size ifFalse: [^false].\r
            do: [|:v| (s includes: v) ifFalse: [^false]].\r
            true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_remove: v IfAbsent: ab = ( |\r
            | removeKey: v IfAbsent: ab).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: dictionary place holders\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         values = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'abstractSet' -> 'values' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits abstractSet values.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> 'values' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         at: i Put: v = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> 'values' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         copy = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> 'values' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         copySize: n = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSet' -> () From: ( | {\r
         'Category: dictionary place holders\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         values: v = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         < x = ( |\r
            | error: 'sets and dictionaries are unordered').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k IfAbsent: b = ( |\r
            | \r
            if: k\r
            IsPresentDo: [|:v| v]\r
            IfAbsentDo: [b value: k]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fComment: If the specified key is present, return the value associated with it.\r
If it is absent, add the result of the specified block and return it.\r
-- aaa, 2/18/04\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k IfAbsentPut: blk = ( |\r
            | \r
                     if: k\r
            IsPresentDo: [|:v| v]\r
            IfAbsentPut: blk\r
                  AndDo: [|:v| v]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: k Put: v = ( |\r
            | \r
            if: k IsPresentPut: [v] AndDo: [self]\r
                  IfAbsentPut:  [v] AndDo: [self]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         checkHash = ( |\r
            | \r
            " check hashes; crude approximation"\r
            do: [| :v. :k. |\r
                (\r
                  if: k\r
                  IsPresentDo: [|:vv | v == vv]\r
                  IfAbsentDo: false\r
                ) ifFalse: [error: 'hash changed'].\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         clone = ( |\r
            | \r
            resend.clone resetLock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | sync: [unsafe_copy]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyContaining: c = ( |\r
            | \r
            "override to optimize"\r
            (copyRemoveAll desiredMinCapacity: c size) addAll: c).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRemoveAll = ( |\r
            | clone removeAll).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: not sorting\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySortBy: x = ( |\r
            | error: 'cannot sort, try asVector sortBy:').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         desiredMinCapacity: s = ( |\r
            | sync: [unsafe_desiredMinCapacity: s]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         do: b = ( |\r
            | sync: [unsafe_do: b]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: comparison mixins\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         equalityComparisonMixin = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'equalityComparisonMixin' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits abstractSetOrDictionary equalityComparisonMixin.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'equalityComparisonMixin' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hashElement: e = ( |\r
            | e hash).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'equalityComparisonMixin' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         is: e1 EqualTo: e2 = ( |\r
            | e1 = e2).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         if: k IsPresentDo: blk = ( |\r
            | if: k IsPresentDo: blk IfAbsentDo: []).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         if: k IsPresentDo: presentActionBlock IfAbsentDo: absentActionBlock = ( |\r
            | \r
                      if: k\r
            IsPresentAnd: false\r
                     Put: [error: 'should not be called']\r
                   AndDo: presentActionBlock\r
             IfAbsentAnd: false\r
                     Put: [error: 'should not be called']\r
                   AndDo: absentActionBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fComment: If collection contains k invoke presentActionBlock with value at k.\r
If k is absent, add result of evaluating newValueBlock on k,\r
at key k (for dicts) and invoke absentActionBlock with new value.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         if: k IsPresentDo: presentActionBlock IfAbsentPut: newValueBlock AndDo: absentActionBlock = ( |\r
            | \r
                      if: k\r
            IsPresentAnd: false\r
                     Put: [error: 'should not be called']\r
                   AndDo: presentActionBlock\r
             IfAbsentAnd: true\r
                     Put: newValueBlock\r
                   AndDo: absentActionBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fComment: if collection contains k, invoke replacementValueBlock with arg \r
old value and replace contents at k with result of replacementValueBlock.\r
Then invoke presentActionBlock with arg new value.\r
If k is absent, invoke absentActionBlock with k.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         if: k IsPresentPut: replacementValueBlock AndDo: presentActionBlock IfAbsentDo: absentActionBlock = ( |\r
            | \r
                      if: k\r
            IsPresentAnd: true\r
                     Put: replacementValueBlock\r
                   AndDo: presentActionBlock\r
             IfAbsentAnd: false\r
                     Put: [error: 'should not be called']\r
                   AndDo: absentActionBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fComment: if collection contains k, \r
invoke replacementValueBlock with arg old value\r
and replace contents at k with result of replacementValueBlock.\r
Then invoke presentActionBlock with arg new value.\r
If k is absent, add result of evaluating newValueBlock at key k \r
(for dicts) and invoke absentActionBlock with new value.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         if: k IsPresentPut: replacementValueBlock AndDo: presentActionBlock IfAbsentPut: newValueBlock AndDo: absentActionBlock = ( |\r
            | \r
                      if: k\r
            IsPresentAnd: true\r
                     Put: replacementValueBlock\r
                   AndDo: presentActionBlock\r
             IfAbsentAnd: true\r
                     Put: newValueBlock\r
                   AndDo: absentActionBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includesKey: k = ( |\r
            | if: k IsPresentDo: true IfAbsentDo: false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: objects that cannot be keys\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         invalidKeysDo: b = ( |\r
            | \r
            "Override in children (such as hash-table-based sets\r
             or dictionaries) that cannot hold particular objects\r
             (like the emptyMarker or removedMarker)."\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isOrdered = bootstrap stub -> 'globals' -> 'false' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'collection' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         remove: v IfAbsent: fb = ( |\r
            | sync: [ unsafe_remove: v IfAbsent: fb ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeAll = ( |\r
            | sync: [unsafe_removeAll]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeFirst = ( |\r
            | removeFirstIfAbsent: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeKey: k = ( |\r
            | removeKey: k\r
            IfAbsent: [error: k printString, ' is absent']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: safety mixins\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         safeMixin = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'safeMixin' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits abstractSetOrDictionary safeMixin.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         selectAtRandom: howMany = ( |\r
            | \r
            selectAtRandom: howMany IfFail: [|:e| error: e]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         selectAtRandom: howMany IfFail: fb = ( |\r
             r.\r
             x.\r
            | \r
            size < howMany ifTrue: [^ fb value: 'not enough elements'].\r
            x: copy.\r
            r: copyRemoveAll.\r
            howMany do: [|ks. i. k|\r
              ks: x keys asVector.\r
              i: random integer: ks size.\r
              k: keys at: i.\r
              r add: (x at: k) WithKey: k.\r
              x remove: k.\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'unsafeMixin' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         resetLock = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'unsafeMixin' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         sync: b = ( |\r
            | b value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         with: c Do: b = ( |\r
            | sync: [ unsafe_with: c Do: b ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: hash table based\\x7fComment: representation-indep\r
set\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hashTableSet = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits hashTableSet.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         abstractTraits* = bootstrap stub -> 'traits' -> 'abstractSet' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         at: i ReplaceKey: k Value: v = ( |\r
            | \r
            myKeys   at: i Put: k.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includes: v = ( |\r
            | \r
            includesKey: v).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includesKey: k = ( |\r
            | \r
            representationTraits.includesKey: k).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: markers\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         invalidKeysDo: b = ( |\r
            | \r
            representationTraits.invalidKeysDo: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         key: k OrValueAt: i = ( |\r
            | k).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         keyAtOrValueAt: i = ( |\r
            | myKeys at: i).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: hash table based\\x7fComment: set or dictionary behavior\r
implemented by a hash table\r
-- dmu 2/97\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hashTableSetOrDictionary = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits hashTableSetOrDictionary.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         representationTraits* = bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         usingHashForOldKeyIfPossible: i AddKey: k Value: v = ( |\r
            | \r
            (comparisonTraits is: k EqualTo: v) \r
              ifTrue: [resend.usingHashForOldKeyIfPossible: i AddKey: k Value: v]\r
               False: [add: v]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSet' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         usingHashForOldKeyIfPossible: i ReplaceKey: k Value: v = ( |\r
            | \r
            (comparisonTraits is: k EqualTo: v)\r
                  ifTrue: [resend.usingHashForOldKeyIfPossible: i ReplaceKey: k Value: v]\r
                   False: [remove: k.\r
                              add: v]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         buckets = ( |\r
            | myKeys size).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fComment: There are two notions of size associated with hash tables:\r
 1. The number of buckets. This is a strictly internal\r
    measure. It is not part of the exported interface.\r
 2. The capacity, which is the number of elements that \r
    can be put in the hash table before a growing rehash \r
    is forced. The capacity concept is exported through\r
    the public messages   \\"capacity\\" and \\"desiredMinCapacity:\\".\r
The relationship between capacity and buckets is:\r
    capacity = ((buckets * growLimit) / 100).\r
This value is also cached as \\"highMark\\" for efficiency reasons.\r
A further invariant is that \\"buckets\\" must be a power of 2\r
(for efficiency, so that we can use \\"&&\\" instead of \\"%\\" in\r
the \\"hash:\\" method). Max size without rehash happening.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         capacity = ( |\r
            | highMark - 1).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         comparisonTraits = bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> 'equalityComparisonMixin' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         decSize = ( |\r
            | \r
            size: size - 1.\r
            size <= lowMark ifTrue: [resizeTo: buckets/2 max: minBuckets].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> 'emptyMarker' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         p* = bootstrap stub -> 'traits' -> 'oddball' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         getValue: valueBlock Arg1: x Arg2: k = ( |\r
             newV.\r
             oldSize.\r
            | \r
            oldSize: size. "cheap check for valueBlock perturbing me"\r
            newV: valueBlock value: x With: k.\r
            size = oldSize ifFalse: [\r
                    error: \r
                             'Cannot use if:... message when\r
                              a Put: block alters receiver; in this case size was ',\r
                              oldSize printString, ' before block and is ',\r
                              size printString, ' after.  Offending block is: ',\r
                              valueBlock printString.\r
            ].\r
            newV).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fComment: The following numbers are performance critical. They determine \r
the space utilization. E.g. a growing hash table will on average\r
be 3*growLimit/4 percent full, whereas a shrinking hash table will\r
be 3*shrinkLimit/2 percent full. Also, growLimit determines worst \r
case expected performance, when inserting into a hash table that\r
is \\"almost at the rehash limit\\". Specifically,\r
    1/(1.0 - growLimit/100.0) \r
probes are expected before an empty bucket is found. \r
When this many percent full, double capacity.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         growLimit = 85.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: hashing\\x7fComment: Because we use && here, the number of buckets\r
in a hash table must be a power of 2.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         hash: x = ( |\r
            | \r
            buckets predecessor && (comparisonTraits hashElement: x)).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: fast accessing and adding\\x7fComment: if collection contains k, \r
invoke replacementValueBlock with arg old value\r
and replace contents at k with result of replacementValueBlock.\r
Then invoke presentActionBlock with arg new value.\r
If k is absent, add result of evaluating newValueBlock at key k \r
(for dicts) and invoke absentActionBlock with new value.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         if: k IsPresentAnd: doPresentPut Put: replacementValueBlock AndDo: presentActionBlock IfAbsentAnd: doAbsentPut Put: newValueBlock AndDo: absentActionBlock = ( |\r
            | \r
            indexOf: k IfPresent:  [|:i. :oldKey| \r
              doPresentPut ifTrue: [|newValue|\r
                newValue: getValue: replacementValueBlock Arg1: (keyAtOrValueAt: i) Arg2: k.\r
                usingHashForOldKeyIfPossible: i ReplaceKey: k Value: newValue.\r
                presentActionBlock value: newValue With: k.\r
              ] False: [\r
                presentActionBlock value: (keyAtOrValueAt: i) With: oldKey.\r
              ].\r
            ] IfAbsent: [|:i|\r
              doAbsentPut ifTrue: [|newValue|\r
                newValue: getValue: newValueBlock Arg1: k Arg2: nil.\r
                usingHashForOldKeyIfPossible: i AddKey: k Value: newValue.\r
                absentActionBlock value: newValue With: k.\r
              ] False: [\r
                absentActionBlock value: k.\r
              ].\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         incSize = ( |\r
            | \r
            size: size + 1.\r
            size >= highMark ifTrue: [resizeTo: 2*buckets].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includesKey: k = ( |\r
            | \r
            indexOf: k IfPresent: true IfAbsent: false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: hashing\\x7fComment: Invokes the appropriate block with the index of the key.\r
Try to get rid of removed markers.\r
Return the value of the block.\r
Optimized with Ole\\'s suggestion to have two loops -- Dave 9/92\r
Optimized to use array index checking for detecting when\r
to wrap around -- Ole Agesen, 3/93.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         indexOf: key IfPresent: pb IfAbsent: ab = ( |\r
            | \r
            sync: [ unsafe_indexOf: key IfPresent: pb IfAbsent: ab ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: hashing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         indexOf: key IfPresent: pb IfAbsent: ab FirstRM: firstRM = ( |\r
             firstWrap <- bootstrap stub -> 'globals' -> 'true' -> ().\r
             i <- 0.\r
            | \r
            i: firstRM + 1.\r
            [|k|\r
                k: (myKeys at: i IfAbsent: [\r
                    firstWrap ifTrue: [firstWrap: false. i: 0. myKeys at: 0] \r
                               False: [^ ab value: firstRM].\r
                ]).\r
                emptyMarker    = k  ifTrue: [^ ab value: firstRM].\r
                       (removedMarker = k) not  \r
                 &&  [ comparisonTraits is: key EqualTo: k]  ifTrue: [\r
                    at: firstRM ReplaceKey: k             Value: (key: k OrValueAt: i).\r
                    at: i       ReplaceKey: removedMarker Value:  nil.\r
                  ^ pb value: firstRM With: k.\r
                ].\r
                i: i + 1.\r
            ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: markers\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         invalidKeysDo: b = ( |\r
            | \r
            b value: emptyMarker.\r
            b value: removedMarker.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         removeAllBuckets: newBuckets = ( |\r
            | \r
            myKeys:     vector copySize: newBuckets FillingWith: emptyMarker.\r
            values:     vector copySize: newBuckets.\r
            "Cache the two marks to save time on critical paths (add,remove)."\r
            lowMark:  (buckets * shrinkLimit) / 100.\r
            highMark: (buckets *   growLimit) / 100.\r
            size: 0.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fComment: Remove an arbitrary element from the set or dictionary.\r
Return the removed element (not the key).\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeFirstIfAbsent: absentBlk = ( |\r
            | \r
            myKeys do: [|:k. :i|\r
                (emptyMarker != k) && [removedMarker != k] ifTrue: [|v|\r
                    v: (keyAtOrValueAt: i).\r
                    myKeys at: i Put: removedMarker.\r
                    values at: i Put: nil.\r
                    decSize.\r
                    ^ v.\r
                ].\r
            ].\r
            absentBlk value: 'no element to remove').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         removeKey: k IfAbsent: b = ( |\r
            | \r
            indexOf: k IfPresent: [ |:i|\r
                myKeys   at: i Put: removedMarker.\r
                values   at: i Put: nil.\r
                decSize.\r
            ] IfAbsent: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> 'removedMarker' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         p* = bootstrap stub -> 'traits' -> 'oddball' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         resizeTo: newBuckets = ( | {\r
                 'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
                \r
                 oldSize <- 0.\r
                }  {\r
                 'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
                \r
                 s.\r
                } \r
            | \r
            newBuckets = buckets ifTrue: [^ self].\r
            oldSize: size.\r
            s: clone.\r
            removeAllBuckets: newBuckets.\r
            addAll: s.\r
            "The following test guards against inconsistent hash tables\r
             in which the keys have mutated. The test is not 100% reliable,\r
             but it is a cheap test, compared to the cost of rehashing,\r
             so we may as well do it."\r
            oldSize != size ifTrue: [\r
                s checkHash.\r
                error: 'size error after rehashing - mutating keys?',\r
                       ' (old size=', oldSize printString,\r
                       ', new size=', size    printString, ')'.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fComment: When this many percent full, halve capacity.\r
See commment in growLimit.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         shrinkLimit = 20.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_copy = ( |\r
            | \r
            (clone myKeys: myKeys copy) values: values copy).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: sizing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_desiredMinCapacity: s = ( | {\r
                 'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
                \r
                 r <- 2.\r
                } \r
            | \r
            0 > s ifTrue: [error: 'negative capacity requested'].\r
            [((growLimit * r) / 100) <= s] whileTrue: [r: 2 * r].\r
            minBuckets: r.    "Must be a power of 2."\r
            resizeTo: minBuckets.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_do: b = ( |\r
            | \r
            isEmpty ifTrue: [^self]. "an optimization"\r
            myKeys do: [ | :k. :i. |\r
                (emptyMarker = k) || [removedMarker = k] ifFalse: [\r
                    b value: (key: k OrValueAt: i) With: k].\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: hashing\\x7fComment: Invokes the appropriate block with the index of the key.\r
Try to get rid of removed markers.\r
Return the value of the block.\r
Optimized with Ole\\'s suggestion to have two loops -- Dave 9/92\r
Optimized to use array index checking for detecting when\r
to wrap around -- Ole Agesen, 3/93.\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_indexOf: key IfPresent: pb IfAbsent: ab = ( |\r
             firstWrap <- bootstrap stub -> 'globals' -> 'true' -> ().\r
             i <- 0.\r
            | \r
            i: hash: key.\r
            [|k|\r
                k: (myKeys at: i IfAbsent: [\r
                    firstWrap ifTrue: [firstWrap: false. i: 0. myKeys at: 0] \r
                               False: [error: 'I should never get this full!'].\r
                ]).\r
                emptyMarker   = k    ifTrue: [^ ab  value: i].\r
                removedMarker = k    ifTrue: [^ indexOf: key IfPresent: pb \r
                                                  IfAbsent: ab FirstRM: i].\r
                (comparisonTraits is: key EqualTo: k) ifTrue: [^ pb  value: i With: k].\r
                i: i + 1.\r
            ] loop).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_removeAll = ( |\r
            | removeAllBuckets: minBuckets).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: iterating\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_with: c Do: b = ( |\r
             i <- 0.\r
            | \r
            isEmpty ifTrue: [^ self]. "an optimization"\r
            c do: [ | :v2. :k2. k1. v1 |\r
              [ | :exit. |\r
                i >= myKeys size ifTrue: [^ self].\r
                k1: myKeys at: i.\r
                (emptyMarker = k1) || [removedMarker = k1] ifFalse: [\r
                  v1: key: k1 OrValueAt: i.\r
                  i: i succ.\r
                  exit value.\r
                ].\r
                i: i succ.\r
              ] loopExit.\r
              b value: v1 With: v2 With: k1 With: k2.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         usingHashForOldKeyIfPossible: i AddKey: k Value: v = ( |\r
            | \r
            at: i ReplaceKey: k Value: v.\r
            incSize).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         usingHashForOldKeyIfPossible: i ReplaceKey: k Value: v = ( |\r
            | \r
            at: i ReplaceKey: k Value: v).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'set' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'set'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'set' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'hashTableSet' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: dictionaries\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         dictionary = bootstrap define: bootstrap stub -> 'globals' -> 'dictionary' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'parent' From:\r
             bootstrap remove: 'prototype' From:\r
             globals set copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'dictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals dictionary.\r
\r
CopyDowns:\r
globals set. copy \r
SlotsToOmit: parent prototype.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: hash table based\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         dictionary = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'dictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits dictionary.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'dictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'dictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'dictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototype = ( |\r
            | \r
            dictionary).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'dictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: InitializeToExpression: ( vector _Clone: 4 Filler: nil )\\x7fVisibility: private'\r
        \r
         values <-  vector _Clone: 4 Filler: nil .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         setAndDictionary = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules setAndDictionary.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         myComment <- 'Common behavior for sets and dictionary implemented via hash tables.\\"\r
\r
            \\"Set implemented with a hash table.\\"\r
            \\"Dictionary implemented with a hash table.'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         postFileIn = ( |\r
            | \r
            set removeAll.\r
            dictionary removeAll.\r
            "resend.postFileIn").\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.19 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'setAndDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subpartNames <- 'orderedDictionary\r
idSetAndDictionary\r
universalSetAndDictionary\r
customizableSetAndDictionary\r
'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: hash table based\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sharedDictionary = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'sharedDictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits sharedDictionary.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'sharedDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'sharedDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: hash table based\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sharedSet = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'sharedSet' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits sharedSet.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'sharedSet' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'sharedSet' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: abstract\\x7fComment: representation-indep\r
dictionary\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         abstractDictionary = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits abstractDictionary.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = x = ( |\r
            | x equalsDictionary: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         add: a = ( |\r
            | at: a key Put: a value).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         addAll: c = ( |\r
            | c do: [ | :v. :k. | at: k Put: v ]. self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         equalsDictionary: s = ( |\r
            | sync: [unsafe_equalsDictionary: s ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'abstractSetOrDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         printStringKey: k = ( |\r
            | (k printStringSize: 20), '->').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: sorting\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         sortedDo: b = ( |\r
            | \r
            keys asVector sortedDo: [|:n| b value: (at: n) With: n].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( |\r
            | \r
            "Sort the elements for preserving the storestring fixpoint"\r
            keyedStoreStringIfFail: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_equalsDictionary: s = ( |\r
            | \r
            == s ifTrue: [^true].   "optimization"\r
            size = s size ifFalse: [^false].\r
            do: [ |:v. :k| (s at: k IfAbsent: [^false]) = v ifFalse: [^false]].\r
            true).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'abstractDictionary' -> () From: ( | {\r
         'Category: removing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unsafe_remove: v IfAbsent: ab = ( |\r
            | \r
            removeKey: keyOf: v IfAbsent: [^ ab value]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asDictionary = ( |\r
            | \r
            dictionary copyContaining: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collection' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSet = ( |\r
            | \r
            set copyContaining: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'collector' -> () From: ( | {\r
         'Category: conversions\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSet = ( | {\r
                 'ModuleInfo: Module: collector InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            prependIntoGrowable: set  By: [|:r. :e| r add:      e element]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'dictionary' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'dictionary'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: unordered\\x7fCategory: hash table based\\x7fComment: representation-indep\r
dictionary\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hashTableDictionary = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits hashTableDictionary.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'dictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'hashTableDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         abstractTraits* = bootstrap stub -> 'traits' -> 'abstractDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'Category: adding\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         at: i ReplaceKey: k Value: v = ( |\r
            | \r
            myKeys   at: i Put: k.\r
            values   at: i Put: v.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'dictionary'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         includesKey: k = ( |\r
            | \r
            representationTraits.includesKey: k).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'Category: markers\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         invalidKeysDo: b = ( |\r
            | \r
            representationTraits.invalidKeysDo: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         key: k OrValueAt: i = ( |\r
            | values at: i).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         keyAtOrValueAt: i = ( |\r
            | values at: i).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'hashTableDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         representationTraits* = bootstrap stub -> 'traits' -> 'hashTableSetOrDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'sharedDictionary' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'sharedDictionary'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'sharedDictionary' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'hashTableDictionary' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'sharedSet' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: setAndDictionary InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'sharedSet'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'sharedSet' -> () From: ( | {\r
         'ModuleInfo: Module: setAndDictionary InitialContents: FollowSlot'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'hashTableSet' -> ().\r
        } | ) \r
\r
\r
\r
 '-- Sub parts'\r
\r
 bootstrap read: 'orderedDictionary' From: 'core'\r
 bootstrap read: 'idSetAndDictionary' From: 'core'\r
 bootstrap read: 'universalSetAndDictionary' From: 'core'\r
 bootstrap read: 'customizableSetAndDictionary' From: 'core'\r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules setAndDictionary postFileIn\r
`;var mo=` 'Sun-$Revision: 30.12 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fComment: largest small integer\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         maxSmallInt = 536870911.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fComment: smallest small integer\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         minSmallInt = -536870912.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         smallInt = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'smallInt' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'smallInt' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules smallInt.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'smallInt' -> () From: ( | {\r
         'ModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'smallInt' -> () From: ( | {\r
         'ModuleInfo: Module: smallInt InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'smallInt' -> () From: ( | {\r
         'ModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'smallInt' -> () From: ( | {\r
         'ModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.12 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'smallInt' -> () From: ( | {\r
         'ModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         subpartNames <- 'smallIntTests\r
'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: numbers\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         smallInt = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits smallInt.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         != a = ( |\r
            | asSmallInteger _IntNE: a IfFail: [(= a) not]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         % a = ( |\r
            | \r
             asSmallInteger _IntMod: a IfFail: [| :error. :name. |\r
            "Return receiver a receiver. Obeys identity: a%b = a - (b * a/b)."\r
               ('badTypeError' == error) ifTrue: [\r
                   " use double dispatching "\r
                   a moduloSmallInteger: asSmallInteger ] False: [\r
               ('overflowError' == error) ifTrue: [\r
                   " retry after coercing to bigInts "\r
                   asBigInteger % a asBigInteger ] False: [\r
               primitiveFailedError: error Name: name ]]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fComment: bitwise and\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         && a = ( |\r
            | asSmallInteger _IntAnd: a asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         * a = ( |\r
            | asSmallInteger _IntMul: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a multiplySmallInteger: asSmallInteger ] False: [\r
            ('overflowError' == error) ifTrue: [\r
                " retry after coercing to bigInts "\r
                asBigInteger * a asBigInteger ] False: [\r
            primitiveFailedError: error Name: name ]]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         + a = ( |\r
            | asSmallInteger _IntAdd: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a addSmallInteger: asSmallInteger ] False: [\r
            ('overflowError' == error) ifTrue: [\r
                " retry after coercing to bigInts "\r
                asBigInteger + a asBigInteger ] False: [\r
            primitiveFailedError: error Name: name ]]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         +> a = ( |\r
            | asSmallInteger _IntArithmeticShiftRight: a asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         - a = ( |\r
            | asSmallInteger _IntSub: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a subtractSmallInteger: asSmallInteger ] False: [\r
            ('overflowError' == error) ifTrue: [\r
                " retry after coercing to bigInts "\r
                asBigInteger - a asBigInteger ] False: [\r
            primitiveFailedError: error Name: name ]]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: Integer division according to:\r
| a/b |  =  |a| / |b|\r
and\r
|a| <=  | a/b | * |b|  <  |a| + |b|\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         / a = ( |\r
            | asSmallInteger _IntDiv: a IfFail: [| :error. :name. |\r
            ('badTypeError' == error) ifTrue: [\r
                " use double dispatching "\r
                a divideSmallInteger: asSmallInteger ] False: [\r
            ('overflowError' == error) ifTrue: [\r
                " retry after coercing to bigInts "\r
                asBigInteger / a asBigInteger ] False: [\r
            primitiveFailedError: error Name: name ]]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         < a = ( |\r
            | asSmallInteger _IntLT: a IfFail: [\r
            a reverseLessThanSmallInteger: asSmallInteger]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         <+ a = ( |\r
            | asSmallInteger _IntArithmeticShiftLeft:  a asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         << a = ( |\r
            | asSmallInteger _IntLogicalShiftLeft:     a asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         <= a = ( |\r
            | asSmallInteger _IntLE: a IfFail: [\r
            a reverseLessThanOrEqualSmallInteger: asSmallInteger]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = a = ( |\r
            | asSmallInteger _IntEQ: a IfFail: [\r
            a equalsSmallInteger: asSmallInteger]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         > a = ( |\r
            | asSmallInteger _IntGT: a IfFail: [\r
            a reverseGreaterThanSmallInteger: asSmallInteger]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         >= a = ( |\r
            | asSmallInteger _IntGE: a IfFail: [\r
            a reverseGreaterThanOrEqualSmallInteger: asSmallInteger]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         >> a = ( |\r
            | asSmallInteger _IntLogicalShiftRight:    a asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fComment: bitwise xor\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ^^ a = ( |\r
            | asSmallInteger _IntXor: a asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         addBigInteger: a = ( |\r
            | a + asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         addFloat: a = ( |\r
            | a + asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         addSmallInteger: a = ( |\r
            | a + asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asBigInteger = ( |\r
            | bigInt fromInt: asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asByte = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asFloat = ( |\r
            | asSmallInteger _IntAsFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: coercions\\x7fComment: A smallInt is also an int32, so\r
this coercion is easy!\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asInt32 = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: coercions\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSmallIntegerIfFail: fb = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: miscellaneous\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bitSize = ( |\r
            | typeSizes bitSize:  'self_int').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: miscellaneous\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         byteSize = ( |\r
            | typeSizes byteSize: 'self_int').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         compareBigInteger: a IfLess: lb Equal: eb Greater: gb = ( |\r
            | \r
            asBigInteger compare: a asBigInteger \r
                IfLess: lb Equal: eb Greater: gb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fComment: bitwise complement\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         complement = ( |\r
            | -1 - self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         divideBigInteger: a = ( |\r
            | a / asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         divideFloat: a = ( |\r
            | a / asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         divideSmallInteger: a = ( |\r
            | a / asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         equalsBigInteger: a = ( |\r
            | asBigInteger = a asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         equalsFloat: a = ( |\r
            | a = asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         equalsSmallInteger: a = ( |\r
            | a = asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bitfield operations\\x7fComment: Return the contents of the bitfield at the given offset. The mask argument\r
is a right-justified mask for the bitfield (i.e., for a bitfield of size N,\r
the mask is an integer whose N least significant bits are one and whose\r
remaining bits are zero).\r
\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         getBitFieldOffset: offset Mask: mask = ( |\r
            | \r
            (>> offset) && mask).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bitfield operations\\x7fComment: Return true if the bit at the given offset in the receiver\r
is one, false if it is zero.\r
\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         getFlagOffset: offset = ( |\r
            | \r
            ((>> offset) && 1) = 1).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         moduloBigInteger: a = ( |\r
            | a % asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         moduloFloat: a = ( |\r
            | a % asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         moduloSmallInteger: a = ( |\r
            | a % asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         multiplyBigInteger: a = ( |\r
            | a * asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         multiplyFloat: a = ( |\r
            | a * asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         multiplySmallInteger: a = ( |\r
            | a * asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         numberOfOnes = ( |\r
            | \r
            = 0 ifTrue: [^ 0].\r
            < 0 ifTrue: [^ bitSize - complement numberOfOnes].\r
              (&& 1)  + (+> 1) numberOfOnes).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'ModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'integer' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         reverseGreaterThanFloat: a = ( |\r
            | a > asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         reverseGreaterThanOrEqualFloat: a = ( |\r
            | a >= asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseGreaterThanOrEqualSmallInteger: a = ( |\r
            | a >= asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseGreaterThanSmallInteger: a = ( |\r
            | a > asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         reverseLessThanFloat: a = ( |\r
            | a < asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         reverseLessThanOrEqualFloat: a = ( |\r
            | a <= asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseLessThanOrEqualSmallInteger: a = ( |\r
            | a <= asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         reverseLessThanSmallInteger: a = ( |\r
            | a < asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bitfield operations\\x7fComment: Return the result of setting the specified bitfield of the receiver to\r
the given value. The low-order bit of the bitfield is offset bits from\r
the LSB of the receiver. The mask argument is a right-justified mask\r
for the bitfield as described in getBitField:Mask:.\r
\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         setBitFieldOffset: offset Mask: mask Value: value = ( |\r
             maskedValue.\r
            | \r
\r
            maskedValue: mask && value asInteger.\r
            (value = maskedValue) ifFalse: [\r
                error: 'attempting to assign a value too large for given bit field'.\r
            ].\r
            (&& (mask << offset) complement) || (maskedValue << offset)).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bitfield operations\\x7fComment: Return the result of setting the bit at the given\r
offset in the receiver to 1 if the given boolean is\r
true or 0 if the given boolean is false.\r
\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         setFlagOffset: offset To: aBoolean = ( |\r
            | \r
            aBoolean\r
                ifTrue: [ || (1 << offset) ]\r
                 False: [ && (1 << offset) complement ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         subtractBigInteger: a = ( |\r
            | a - asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fComment: _\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot'\r
        \r
         subtractFloat: a = ( |\r
            | a - asFloat).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: arithmetic\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         subtractSmallInteger: a = ( |\r
            | a - asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'smallInt' -> () From: ( | {\r
         'Category: bits\\x7fComment: bitwise or\\x7fModuleInfo: Module: smallInt InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         || a = ( |\r
            | asSmallInteger _IntOr:  a asSmallInteger).\r
        } | ) \r
\r
\r
\r
 '-- Sub parts'\r
\r
 bootstrap read: 'smallIntTests' From: 'core'\r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules smallInt postFileIn\r
`;var go=` 'Sun-$Revision: 30.23 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         highestPrintableChar = '~'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: characters\\x7fComment: random needs these:\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         lowestPrintableChar = ' '.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         string = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules string.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- _CurrentTimeString.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         myComment <- 'Inheritance hierarchy of strings:\r
\r
              string\r
                immutableString\r
                  canonicalString\r
                mutableString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         postFileIn = ( |\r
            | \r
            traits canonicalString _RemoveSlot: 'print' IfFail: [].\r
            '' initializeAscii.\r
            '' initializeCachedStoreCharacters.\r
            "resend.postFileIn").\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.23 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         subpartNames <- 'stringTests\r
'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mutableString = bootstrap define: bootstrap stub -> 'globals' -> 'mutableString' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'parent' From:\r
             globals byteVector copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'mutableString' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals mutableString.\r
\r
CopyDowns:\r
globals byteVector. copy \r
SlotsToOmit: parent.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         mutableString = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits mutableString.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'mutableString' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: iterating\\x7fComment: Iterate over the elements\\' integer values\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bytesDo: aBlock = ( |\r
            | \r
            do: aBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         canonicalString = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits canonicalString.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( | {\r
         'Category: comparing\\x7fComment: optimization: use == to speed up the following:\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = s = ( |\r
            | == s ifTrue: true False: [ s equalsCanonicalString: self ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         canonicalize = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         equalsCanonicalString: s = ( |\r
            | == s).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isCanonical = bootstrap stub -> 'globals' -> 'true' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isPrefixOf: s = ( |\r
            | == s ifTrue: true False: [ resend.isPrefixOf: s ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isSuffixOf: s = ( |\r
            | == s ifTrue: true False: [ resend.isSuffixOf: s ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         immutableString = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits immutableString.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'canonicalString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'immutableString' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: index PutByte: byte IfAbsent: block = ( |\r
            | immutableError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyMutable = ( |\r
            | \r
            (mutableString copySize: size) fillFrom: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize: len FillingWith: filler = ( |\r
            | \r
            "this returns a mutable version"\r
            (mutableString copySize: len FillingWith: filler) fillFrom: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         immutableError = ( |\r
            | error: 'cannot modify an immutable string').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         string = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'string' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits string.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'string' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'immutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototypeForCopying = bootstrap stub -> 'globals' -> 'mutableString' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asByteVector = ( |\r
            | byteVector copyContaining: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | clone).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyMutable = ( |\r
            | copy).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize: len FillingWith: filler = ( |\r
            | \r
            cloneSize: len FillingWith: filler asByte).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'Comment: You would think this would be true, but\r
the machinery does not exist to file in something like:\r
\\'abc\\' copyMutable\r
when nothing is filed in yet. -- dmu 4/1\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isImmutableForFilingOut = bootstrap stub -> 'globals' -> 'false' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'string' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 f.\r
                } \r
            | \r
            isEmpty ifTrue: [^ 'mutableString'].\r
            f: first.\r
            findFirst:  [|:c| c != f]\r
            IfPresent:  [ (resend.storeStringIfFail: fb), ' copyMutable']\r
             IfAbsent:  ['mutableString copySize: ', size storeString,\r
                         ' FillingWith: ', first storeString]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'mutableString' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringNeeds = ( |\r
            | mutableString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asBigInteger = ( |\r
            | asInteger asBigInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asByte = ( |\r
            | asByteFor: 'asByte').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         asByteFor: op = ( |\r
            | \r
            1 = size ifFalse: [\r
                error: op, ' only works on strings of size 1, but I',\r
                    ' (', self, ') have size ', size printString.\r
            ].\r
            firstByte).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asEscapeSequence = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 escapeCodes = 'nr\\\\tfvba\\"\\'?'.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 escapees = '\r
\r
\\\\	\\f\\v\\b\\a\\"\\'?'.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 r <- ''.\r
                } \r
            | \r
\r
            "return escape sequence for the string"\r
            do: [| :c. | \r
                r: r, '\\\\', [|:exit|\r
                    escapeCodes at: escapees keyAt: c IfAbsent: [\r
                        exit value: 'x', (\r
                                 c asByte printStringBase: 16 \r
                                                  PadWith: '0' \r
                                                   ToSize: 2\r
                        ) \r
                    ].\r
                ]  exitValue.\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asFloat = ( |\r
            | \r
            asFloatIfFail: [|:e| 'error, not a float: ', e printString]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asFloatIfFail: fb = ( |\r
             r.\r
            | \r
            r: evalIfFail: [ |:e| ^ fb value: e].\r
            (reflect: r) isReflecteeFloat ifFalse: [ ^ fb value: self].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asInteger = ( |\r
            | asIntegerIfFail: [ error: 'not a number' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asIntegerIfFail: b = ( |\r
            | \r
            asIntegerParseWith: [ | :n. :digit. |\r
                digit isDigit ifFalse: [ ^ b value ].\r
                (n * 10) + (digit asByte - '0' asByte). ]\r
              IfFail: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         asIntegerParseWith: block IfFail: fb = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 n <- 0.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 neg.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 start.\r
                } \r
            | \r
            = '' ifTrue: [^fb value].\r
            first = '-' ifTrue: [ neg: true.  start: 1. ] \r
                         False: [ neg: false. start: 0. ].\r
            start upTo: size Do: [ | :i | n: block value: n With: (at: i) ].\r
            neg ifTrue: [ n negate ] False: [ n ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSelector = ( |\r
            | selector copyStr: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing as a slot\\x7fComment: parses slot names & initializers,\r
returns mirror containing slot(s)\r
-- Ungar, 12/23/94\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSlotIfFail: block = ( |\r
             postfix = '\r
|'.\r
             prefix = '|\r
'.\r
            | \r
            prefix, self, postfix parseObjectBodyIfFail: [ |:e|\r
              e start y = 0  ifTrue: [error: 'could not parse prefix'].\r
              e start: e start x @ e start y pred.\r
              block value: e]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSmallInteger = ( |\r
            | asInteger asSmallInteger).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asSmallIntegerIfFail: fb = ( |\r
            | \r
            (asIntegerIfFail: [|:e| ^ fb value: e])\r
              asSmallIntegerIfFail: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asString = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fCategory: tokenizing\\x7fComment: Return a list of the individual tokens in this string.\r
Tokens are identified by splitting the string at characters\r
in separatorsCollection.\r
\r
See tokenizingUnitTests for examples.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asTokensSeparatedByCharactersIn: separatorsCollection = ( |\r
             separatorsSet.\r
            | \r
            separatorsSet: separatorsCollection asSet.\r
            asTokensSeparatedByCharactersSatisfying: [|:c| separatorsSet includes: c]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fCategory: tokenizing\\x7fComment: Return a list of the individual tokens in this string.\r
Tokens are identified by splitting the string at characters\r
for which aBlock returns true.\r
\r
See tokenizingUnitTests for examples.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asTokensSeparatedByCharactersSatisfying: aBlock = ( |\r
            | \r
            asTokensSeparatedByItemsSatisfying: aBlock).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fCategory: tokenizing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asTokensSeparatedBySubstring: s = ( |\r
             i.\r
             l.\r
             p.\r
            | \r
            l: sequence copyRemoveAll.\r
            l add: 0.\r
            i: 0.\r
            [i < size] whileTrue: [\r
              findSubstring: s\r
                 StartingAt: i\r
                  IfPresent: [|:in| l add: in. i: in + 1]\r
                   IfAbsent: [i: size]].\r
            l add: size. \r
            p: sequence copyRemoveAll.\r
            p add: (copyFrom: 0 UpTo: (l at: 1)).\r
            i: 1.\r
            [i < (l size - 1)] whileTrue: [\r
              p add: (copyFrom: (l at: i) + s size UpTo: (l at: i + 1)).\r
              i: i + 1].\r
            p).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fCategory: tokenizing\\x7fComment: Return a list of the individual tokens in this string.\r
Tokens are identified by splitting the string at spaces,\r
tabs, newlines, or carriage returns.\r
\r
See tokenizingUnitTests for examples.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asTokensSeparatedByWhiteSpace = ( |\r
             whiteSpace = ' 	\r
\r
'.\r
            | \r
            asTokensSeparatedByCharactersIn: whiteSpace).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fCategory: tokenizing\\x7fComment: Return a list of the individual words in this string. This\r
is different from asTokensSeparatedByWhiteSpace because\r
some non-whitespace characters (like . and _) are still\r
considered to be word separators.\r
\r
See tokenizingUnitTests for examples.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asWords = ( |\r
            | \r
            asTokensSeparatedByCharactersSatisfying: [|:c| c isWordSeparator]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: InitializeToExpression: (vector copySize: 256)\\x7fVisibility: private'\r
        \r
         ascii = vector copySize: 256.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: advanced\\x7fComment: evaluate me,\r
context is the receiver (mirror)\r
aResultReporter gets sent\r
  either succeededReturning: returnValue\r
  or     syntaxError: errObject\r
  or     failedInProcess: aProcess\r
-- Ungar, 12/24/94\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asyncEvalObjectBodyInContext: context Prefix: pre Postfix: post ReportingTo: aResultReporter = ( |\r
            | \r
            "spawn a process to evaluate the expression"\r
            scheduler isRunning ifFalse: [\r
              "ugh! need for intialization of ui2Button scripts"\r
              ^ riskyEvalObjBodyContext: context Prefix: pre Postfix: post ReportingTo: aResultReporter.\r
            ].\r
            (message copy receiver: self       \r
                          Selector: 'evalObjectBodyInContext:Prefix:Postfix:ReportingTo:'\r
                          With: context With: pre With: post With: aResultReporter\r
            ) forkForBirthEvent: aResultReporter event).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: advanced\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asyncEvalObjectBodyInContext: context ReportingTo: aResultReporter = ( |\r
            | asyncEvalObjectBodyInContext: context Prefix: '' Postfix: ''ReportingTo: aResultReporter).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: accessing\\x7fComment: these take and return singleton string objects\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: index IfAbsent: b = ( |\r
            | \r
            (byteAt: index IfAbsent: [|:e| ^ b value: e]) asCharacter).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: accessing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: index Put: value IfAbsent: b = ( |\r
            | \r
            at: index PutByte: value asByte IfAbsent: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fCategory: tokenizing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         breakOnFirstSubstring: s = ( |\r
            | \r
            findSubstring: s\r
               StartingAt: 0\r
                IfPresent: [|:in| (list copyRemoveAll add: (copyFrom: 0 UpTo: in))\r
                                               add: (copyFrom: in + 1 UpTo: size)]\r
                 IfAbsent: [self]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: iterating\\x7fComment: Iterate over the elements\\' integer values\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bytesDo: aBlock = ( |\r
            | \r
            firstKey to: lastKey Do: [|:i| aBlock value: (byteAt: i) With: i].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: InitializeToExpression: (vector copySize: 256)\\x7fVisibility: private'\r
        \r
         cachedStoreCharacterSizes = vector copySize: 256.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: InitializeToExpression: (vector copySize: 256)\\x7fVisibility: private'\r
        \r
         cachedStoreCharacters = vector copySize: 256.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         canonicalize = ( |\r
            | asString _StringCanonicalize).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         capitalizationDifference = -32.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: casing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         capitalize = ( |\r
            | \r
            isEmpty ifTrue: [ ^ self ].\r
            isUncapitalized ifFalse: self True: [\r
                copyMutable firstByte: firstByte + capitalizationDifference]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: casing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         capitalizeAll = ( |\r
            | \r
            copyMutable mapBy: [|:c| c isCapitalized ifTrue: c False: [(c asByte + capitalizationDifference) asCharacter]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         charOp: op IsBetween: s1 And: s2 = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 b.\r
                } \r
            | \r
            b: asByteFor: op.\r
            (s1 <= b) && [s2 >= b]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         characterFor: i IfFail: fb = ( |\r
            | ascii at: i IfAbsent: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         controlCharacterDifference = 96.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fCategory: copying with ellipses\\x7fComment: copies at most n characters.\r
Places ellipsis at beginning if ellipFraction is 0,\r
end if ellipFraction is 1. -- dmu\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAtMost: n WithEllipsisAt: ellipFraction = ( |\r
             ellipsis = '...'.\r
             f.\r
             l.\r
             nme.\r
             r.\r
            | \r
            n    <= ellipsis size  ifTrue: [^ellipsis].\r
            size <= n              ifTrue: [^copy].\r
            ellipsis size >= n     ifTrue: [^ellipsis copySize: n].\r
            nme: n - ellipsis size.\r
            f: nme * ellipFraction.\r
            f: f asInteger.\r
            l: nme - f.\r
            (copySize: f), ellipsis, (copyFrom: size - l)).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fCategory: copying with ellipses\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAtMostWithEllipsis: n = ( |\r
            | \r
            copyAtMost: n WithEllipsisAt: 0.5).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fCategory: copying with ellipses\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAtMostWithLeadingEllipsis: n = ( |\r
            | \r
            copyAtMost: n WithEllipsisAt: 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: running\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAtMostWithTrailingEllipsis: n = ( |\r
            | \r
            copyAtMost: n WithEllipsisAt: 1).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyNullTerminated = ( |\r
            | \r
            "Copy and add a trailing '\\0' character,\r
             unless the string already ends in a '\\0'."\r
            isNullTerminated\r
                ifTrue: [ copy ] \r
                 False: [ copySize: size + 1 FillingWith: '\\0' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         defaultTabWidth = 8.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         detabified = ( |\r
            | detabified: defaultTabWidth).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         detabified: tabWidth = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 n.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 newLine <- 0.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 r.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 ri <- 0.\r
                } \r
            | \r
            n: occurrencesOf: '\\t'.\r
            0 = n  ifTrue: [^self].\r
            r: copySize: size + (tabWidth pred * n).\r
            do: [ | :c. :i. |\r
                '\\t' = c ifFalse: [\r
                    r at: ri Put: c.\r
                    ri: ri succ.\r
                    '\\n' = c ifTrue: [ newLine: ri ].\r
                ] True: [\r
                    tabWidth - ((ri - newLine) % tabWidth) do: [\r
                        r at: ri Put: ' '.\r
                        ri: ri succ.\r
                    ].\r
                ].\r
            ].\r
            ri = r size ifTrue: [ r ] False: [ r copySize: ri ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: comparing\\x7fComment: must be public! _\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         equalsCanonicalString: s = ( |\r
            | = s).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         escapeCharacterForStoreString = ( |\r
            | \r
            " convert one character in a store string "\r
            "Some non-printables appear unescaped for formatting."\r
\r
            = '\\n'           ifTrue: [^ self].   \r
            = '\\t'           ifTrue: [^ self].   \r
\r
            isPrintable not  ifTrue: [^ asEscapeSequence].\r
\r
            "Some printables must be escaped to parse correctly."\r
            'emacsHack \\"'.\r
\r
            = '\\"'           ifTrue: [^ asEscapeSequence].\r
            = '\\''           ifTrue: [^ asEscapeSequence].\r
            = '\\\\'           ifTrue: [^ asEscapeSequence].\r
\r
            self "nothing special").\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         escaped = ( |\r
             escapeCodes = 'nr\\\\tfvba\\"\\'?'.\r
             escapees = '\r
\r
\\\\	\\f\\v\\b\\a\\"\\'?'.\r
             r <- ''.\r
            | \r
\r
            "return escape sequence for the string"\r
            do: [| :c | \r
                (escapees includes: c) ifTrue: [\r
                    r: r, '\\\\', (escapeCodes at: (escapees keyAt: c)).\r
                ] False: [\r
                    r: r, c.\r
                ].\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing and running\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         eval = ( |\r
            | \r
            evalIfFail: [|:e| error: 'couldn\\'t parse: ', e printString]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing and running\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         evalIfFail: block = ( |\r
            | \r
            evalInContext: (reflect: lobby) FileName: '<eval>' IfFail: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing and running\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         evalInContext: c FileName: name = ( |\r
            | \r
            evalInContext: c FileName: name\r
                   IfFail: [|:e| error: 'couldn\\'t parse: ', e printString ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing and running\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         evalInContext: ctxt FileName: name IfFail: block = ( |\r
             m.\r
            | \r
            m: parseObjectBodyFileName: name IfFail: [ | :e | ^ block value: e ].\r
            m isReflecteeMethod ifTrue: [ ctxt evaluate: m ]\r
                                 False: [ m reflectee ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: advanced\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         evalObjectBodyInContext: context Prefix: pre Postfix: post ReportingTo: aResultReporter = ( |\r
             p.\r
            | \r
            scheduler isRunning ifFalse: [\r
              ^ riskyEvalObjBodyContext: context Prefix: pre Postfix: post ReportingTo: aResultReporter.\r
            ].\r
            p: process copySend: \r
              message copy receiver: self\r
                           Selector: 'riskyEvalObjBodyContext:Prefix:Postfix:ReportingTo:'\r
                           With: context With: pre With: post With: aResultReporter.\r
            p causeOfBirth: self.\r
            p resume waitForSuspension.\r
            p causeOfDeath = 'terminated'\r
              ifFalse: [ aResultReporter failedInProcess: p ].\r
\r
            aResultReporter).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: advanced\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         evalObjectBodyInContext: context ReportingTo: aResultReporter = ( |\r
            | \r
            evalObjectBodyInContext: context Prefix: '' Postfix: ''ReportingTo: aResultReporter).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         filler = ' '.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         firstByte = ( |\r
            | byteAt: firstKey).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         firstByte: b = ( |\r
            | at: firstKey PutByte: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: lines\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         firstLine = ( |\r
            | \r
            do: [|:c. :i| c isLineBreak ifTrue: [^ copyAtMost: i]].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         fixLineBreaksForPrinting = ( |\r
            | os fixLineBreaksForPrinting: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         flatString = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: parsing messages\\x7fComment: Used by UIs to extract\r
a selector from an expression\r
in a method that the user selects.\r
-- Ungar, 12/22/94\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         getSelectorFromExpression = ( |\r
            | \r
            "should use ASTs; this way depends on how parser\r
             orders literals"\r
\r
            "An exception: if the text contains a *,\r
             assume it is for a pattern, do not try to parse it\r
             because you just get a *, very annoyingly -- dmu 11/99"\r
            findFirst: [|:c| '*' = c]  IfPresent: [^ self].\r
\r
            ( parseObjectBodyIfFail: [  "user selected an expression"\r
            "maybe user left off last arg"\r
                ( , ' nothing') parseObjectBodyIfFail: [ \r
                ^ shrinkwrapped]]\r
            ) literals last).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hash = ( |\r
            | canonicalize identityHash).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hexAsInteger = ( |\r
            | \r
            hexAsIntegerIfFail: [ error: 'not a hexadecimal number' ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: transforming\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hexAsIntegerIfFail: b = ( |\r
            | \r
            asIntegerParseWith: [ | :n. :digit. r |\r
                digit isDigit ifTrue: [\r
                    r: (digit asByte - '0' asByte).\r
                ] False: [\r
                    ('a' <= digit) && [digit <= 'f'] ifTrue: [\r
                    r: 10 + (digit asByte - 'a' asByte).\r
                ] False: [\r
                    ('A' <= digit) && [digit <= 'F'] ifTrue: [\r
                    r: 10 + (digit asByte - 'A' asByte).\r
                ] False: [\r
                    ^ b value.\r
                ]]].\r
                (n * 16) + r ]\r
              IfFail: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fComment: Indent the receiver string by given number of\r
whitespaces. Indents all lines of the string,\r
except empty lines.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         indent: amount = ( |\r
             i <- 0.\r
             indentStr <- ''.\r
             j <- 0.\r
             lim <- 0.\r
             res <- ''.\r
            | \r
            (0 = amount) || [= ''] ifTrue: [^ self].\r
            indentStr: ('' copySize: amount).\r
            lim: size.\r
            [i < lim] whileTrue: [\r
                j: i.\r
                [(j < lim) && ['\\n' != (at: j)]] whileTrue: [\r
                    j: 1 + j.\r
                ].\r
                i = j ifTrue: [\r
                    res: res & '\\n'.   "Don't indent empty lines."\r
                ] False: [\r
                    res: res & indentStr & (copyFrom: i UpTo: j).\r
                    j != lim ifTrue: [res: res & '\\n'].\r
                ].\r
                i: 1 + j.\r
            ].\r
            res flatString).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         initializeAscii = ( |\r
            | \r
            ascii mapBy: [|:v. :i|\r
                (mutableString copySize: 1 FillingWith: i) canonicalize\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         initializeCachedStoreCharacters = ( |\r
            | \r
            cachedStoreCharacters mapBy: [|:v. :i| \r
                i asCharacter escapeCharacterForStoreString.\r
            ].\r
            cachedStoreCharacterSizes mapBy: [|:v. :i|\r
                (cachedStoreCharacters at: i) size\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isAllWhiteSpace = ( |\r
            | \r
            allSatisfy: [|:v| whiteSpace includes: v]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isCanonical = bootstrap stub -> 'globals' -> 'false' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: casing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isCapitalized = ( |\r
            | first isUpperCase).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isControlCharacter = ( |\r
            | \r
            charOp: 'isControlCharacter' IsBetween: minControlCharByte And: maxControlCharByte).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isDigit = ( |\r
            | \r
            charOp: 'isDigit' IsBetween: minDigitByte And: maxDigitByte).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isLetter = ( |\r
            | isUpperCase || isLowerCase).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isLineBreak = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 b.\r
                } \r
            | \r
            b: asByteFor: 'isLineBreak'.\r
            (b = '\\r' asByte) ||[b = '\\n' asByte]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isLowerCase = ( |\r
            | \r
            charOp: 'isLowerCase' IsBetween: minLCByte And: maxLCByte).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isNullTerminated = ( |\r
            | nonEmpty && [last = '\\0']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isPrintable = ( |\r
            | \r
            charOp: 'isPrintable' IsBetween: minPrintableByte \r
                And: maxPrintableByte).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: casing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isUncapitalized = ( |\r
            | first isLowerCase).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isUpperCase = ( |\r
            | \r
            charOp: 'isUpperCase' IsBetween: minUCByte And: maxUCByte).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isVowel = ( |\r
            | 'aeiouAEIOU' includes: self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         isWordSeparator = ( |\r
            | (isLetter || [isDigit || [= ':']]) not).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: lines\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         lastLine = ( |\r
            | \r
            reverseDo: [|:c. :i| c isLineBreak ifTrue: [^ copyFrom: i succ]].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         leadingSpaces = ( |\r
            | \r
            findFirst:   [|:v| ' ' != v]\r
              IfPresent: [|:v. :i| i]\r
              IfAbsent:  [size]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         leadingWhiteSpace = ( |\r
            | \r
            findFirst: [ | :v | (whiteSpace includes: v) not ]\r
            IfPresent: [ | :v. :i. | i ]\r
             IfAbsent: [ size ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         leftBracket = '\\''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fComment: shrinkwraps left side only\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         leftShrinkwrapped = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 start <- 0.\r
                } \r
            | \r
            start: leadingWhiteSpace.\r
            start >= size ifTrue: [ '' ] False: [ copyFrom: start ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: matching\\x7fComment: Returns whether the pattern matches the receiver.\r
? and * may be used as wild cards in the pattern to match a\r
single character or a sequence of characters.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         matchesPattern: pattern = ( |\r
            | \r
            matchesPattern: pattern IgnoreCase: false).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: matching\\x7fComment: Returns whether the pattern matches the receiver.\r
? and * may be used as wild cards in the pattern to match a\r
single character or a sequence of characters.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         matchesPattern: pattern IgnoreCase: case = ( |\r
             c.\r
             index <- 0.\r
             patternIndex <- 0.\r
             patternSize.\r
             patternStartScan.\r
             stringSize.\r
             stringStartScan.\r
             t.\r
            | \r
\r
            stringSize:  size. \r
            patternSize: pattern size.\r
\r
            [patternIndex < patternSize] whileTrue: [\r
              c: pattern at: patternIndex.\r
              patternIndex:  patternIndex succ.\r
              c = '*' ifTrue: [\r
                patternIndex >= patternSize ifTrue: [^true].\r
                stringStartScan: index.\r
                patternStartScan: patternIndex.\r
              ] False: [\r
                index >= stringSize ifTrue: [^false].\r
                t: at: index.\r
                index: index succ.\r
                (t = c) || [(c = '?') || [case && [t capitalize = c capitalize]]] ifTrue: [\r
                  (patternIndex >= patternSize) && [index < stringSize] ifTrue: [\r
                     stringStartScan ifNil: [^false].\r
                     index: index + (patternStartScan - patternIndex) succ.\r
                     patternIndex: patternStartScan.\r
                  ]\r
                ] False: [\r
                  stringStartScan ifNil: [^false].\r
                  index: index + (patternStartScan - patternIndex) succ.\r
                  patternIndex: patternStartScan]]].\r
            index >= stringSize).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         maxControlCharByte = 31.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         maxDigitByte = 57.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         maxLCByte = 122.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         maxPrintableByte = 126.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         maxUCByte = 90.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minControlCharByte = 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minDigitByte = 48.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minLCByte = 97.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minPrintableByte = 32.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         minUCByte = 65.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         padOnLeft: len = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 s.\r
                } \r
            | \r
            s: self.\r
            len - size do: [ s: ' ', s ].\r
            s).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fComment: pad with spaces to make string of length len\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         padOnRight: len = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 s.\r
                } \r
            | \r
            s: self.\r
            len - size do: [ s: s, ' ' ].\r
            s).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'byteVector' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing string as a method or object body\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         parseErrorPt = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits string parseErrorPt.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: error token\\x7fComment: used when adding a prefix\r
to the string to be parsed\r
-- Ungar, 12/25/94\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         adjustForPrefix: pre Body: body Postfix: post = ( |\r
             nl <- 0.\r
             r.\r
            | \r
            pre do: [|:c| c = '\\n' ifTrue: [nl: nl succ]].\r
            r: copy.\r
            nl > 0   ifTrue: [\r
              r start: start - (0 @ nl).\r
              r end:   end   - (0 @ nl).\r
            ] False: [ \r
              start y = 0  ifTrue: [ r start: start - (pre size @ 0) ].\r
              end   y = 0  ifTrue: [ r   end: end   - (pre size @ 0) ].\r
            ].\r
            case\r
             if: [(r start x min: r start y) < 0] Then: [\r
              r start: 0@0.\r
              r message: 'In prefix: "', pre, '" ', message.\r
              (r end x min: r end y) < 0 ifTrue: [\r
                r end: 0@0.\r
              ].\r
            ] Else: [ "should maybe count nls in string and check for past end" ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'string'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: scanner position\\x7fComment: 0-origin x and y coordinates\r
of end of error\r
-- Ungar, 12/23/94\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         end = ( |\r
            | \r
            scannerColumn pred @ scannerLine pred).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: scanner position\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         end: p = ( |\r
            | scannerColumn: p x succ. scannerLine: p y succ).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: error token\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         errorColumn <- 1.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: error token\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         errorLine <- 1.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: error text\\x7fModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         expecting <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: error text\\x7fModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         message <- 'the prototypical syntax error'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: testing\\x7fModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         prematureEOF = ( |\r
            | 'premature end of input' = message).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         printString = ( |\r
            | \r
            message,\r
            (expecting isEmpty ifTrue: '' False: [', expecting: ', expecting ]),\r
            '.').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: scanner position\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         scannerColumn <- 1.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: scanner position\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         scannerLine <- 1.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: error token\\x7fComment: 0-origin x and y coordinates\r
of start of error\r
-- Ungar, 12/23/94\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         start = ( |\r
            | \r
            errorColumn pred @ errorLine pred).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'parseErrorPt' -> () From: ( | {\r
         'Category: error token\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         start: p = ( |\r
            | errorColumn: p x succ. errorLine: p y succ).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing string as a method or object body\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         parseObjectBody = ( |\r
            | \r
            parseObjectBodyIfFail: [ | :err |\r
                error: '<', self, '>  ',\r
                       ' failed & returned: ', err printString ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing string as a method or object body\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         parseObjectBodyFileName: name IfFail: block = ( |\r
             errObj.\r
            | \r
            errObj: parseErrorPt copy.\r
            asString\r
              _ParseObjectFileName: name\r
                          ErrorObj: errObj\r
                            IfFail: [|:e|  \r
                'outOfMemoryError' = e ifTrue: [\r
                  memory allocationFailedBytes: size * 2.\r
                  ^parseObjectBodyFileName: name\r
                                    IfFail: block.\r
                ] False: [\r
                  block value: errObj\r
                ]\r
              ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: basic\\x7fCategory: parsing string as a method or object body\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         parseObjectBodyIfFail: block = ( |\r
            | \r
            parseObjectBodyFileName: '<a string>' IfFail: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parseObjectIntoPositionTableIfFail: fb = ( |\r
            | \r
             _ParseObjectIntoPositionTableIfFail: [|:e|\r
                    ^ fb value: e.\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         pred = ( |\r
            | predecessor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         predecessor = ( |\r
            | ascii at: (asByteFor: 'predecessor') predecessor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         prependAOrAn = ( |\r
            | \r
            (first isVowel ifTrue: [\r
              first = 'u'   ifTrue: [\r
                ( size = 1 )                       ||\r
                ((size >= 2) && [(at: 1) isVowel]) || \r
                ((size >= 3) && [(at: 2) isVowel])  \r
                  ifTrue: 'a '\r
                  False:  'an '\r
              ] False:    'an ' \r
            ] False:      'a '\r
            ), self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fComment: print must be overridden here to avoid endless recursive calls\r
         to printString. The recursion bottoms out by using the _StringPrint\r
         primitive. This leads to a subtle (but desirable) difference between\r
         the expressions \\'myString printString print\\' and \\'myString print\\'.\r
         The first expression prints the string delimiters whereas the\r
         second does not.\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         print = ( |\r
            | \r
            scheduler isRunning\r
              ifTrue: [stdout write: fixLineBreaksForPrinting] \r
               False: [asString _StringPrint].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printString = ( |\r
            | \r
            leftBracket, self, rightBracket).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         printStringSize: s = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 bsz.\r
                } \r
            | \r
            bsz: leftBracket size + rightBracket size.\r
            leftBracket,    \r
            (copyAtMostWithEllipsis: (s - bsz  max: 0)), \r
            rightBracket).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototype = ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: advanced\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         resultReporter = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits string resultReporter.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'Comment: Put it up at this level\r
so fork can set it.\r
-- Ungar, 1/11/95\\x7fModuleInfo: Module: string InitialContents: InitializeToExpression: (nil)\\x7fVisibility: public'\r
        \r
         event.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         failedInProcess: p = ( |\r
            | \r
            p printLine.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         finished = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'clonable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'Category: error reporting\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         reportError: errObj Title: t = ( |\r
            | \r
            (t, ': ', errObj printString) printLine.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         started = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         starting = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'ModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         succeededReturning: result = ( |\r
            | \r
            result printLine.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> 'resultReporter' -> () From: ( | {\r
         'Category: error reporting\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         syntaxError: err = ( |\r
            | \r
            reportError: err Title: 'Syntax Error').\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         rightBracket = '\\''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: evaluation\\x7fCategory: advanced\\x7fModuleInfo: Module: string InitialContents: FollowSlot'\r
        \r
         riskyEvalObjBodyContext: context Prefix: pre Postfix: post ReportingTo: aResultReporter = ( |\r
             mess.\r
             mirr.\r
            | \r
            " parsing may crash process: (e.g.: | snort = 1 / 0 | 3 + 4)"\r
\r
            mirr: (pre, self, post) parseObjectBodyIfFail: [| :err. |\r
            ^  aResultReporter syntaxError: err adjustForPrefix: pre Body: self Postfix: post\r
            ].\r
            aResultReporter succeededReturning:\r
              mirr isReflecteeMethod\r
                ifTrue: [ context evaluate: mirr ]\r
                 False: [ mirr reflectee ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: running\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         runScript = ( |\r
            | runScriptIfFail: [|:e. :n| error: n, ' error: ', e]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: running\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         runScriptIfFail: fb = ( |\r
            | _RunScriptIfFail: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Comment: behavior for performs\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         sendingParent* = bootstrap stub -> 'traits' -> 'sending' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         shrinkwrapped = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 start <- 0.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 stop <- 0.\r
                } \r
            | \r
            start: leadingWhiteSpace.\r
            stop: size - trailingWhiteSpace.\r
            start >= size ifTrue: [ '' ] False: [ copyFrom: start UpTo: stop ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringIfFail: fb = ( | {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 len <- 0.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 outputIndex <- 0.\r
                }  {\r
                 'ModuleInfo: Module: string InitialContents: FollowSlot'\r
                \r
                 r <- ''.\r
                } \r
            | \r
            " return a string suitable for embedding in a file which will then\r
              parse back to the original string "\r
\r
            false ifTrue: [\r
                "less optimized code:"\r
                do: [|:c | r: r, cachedStoreCharacters at: c asByte. ].\r
                '\\'', r, '\\''.\r
            ].\r
\r
            " use two passes to go faster"\r
            size do: [|:i. | \r
                len: len + (cachedStoreCharacterSizes at: byteAt: i).\r
            ].\r
            r: mutableString copySize: len + 2.\r
            r at: 0 Put: '\\''.\r
            len = size ifTrue: [ "an optimization"\r
                size do: [|:i| r at: i succ PutByte: byteAt: i].\r
            ] False: [\r
                outputIndex: 1.\r
                size do: [|:i. t|\r
                    t: cachedStoreCharacters at: byteAt: i.\r
                    t size do: [|:j|\r
                        r at: outputIndex PutByte: t byteAt: j.\r
                        outputIndex: outputIndex succ.\r
                    ].\r
                ].\r
            ].\r
            r at: r size pred Put: '\\''.\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: printing\\x7fComment: allow \\'\\' for storeString of empty string, a must for the new transporter\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         storeStringNeeds = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'string' -> 'storeStringNeeds' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits string storeStringNeeds.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         succ = ( |\r
            | successor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: characters\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         successor = ( |\r
            | ascii at: (asByteFor: 'successor'  ) successor).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         trailingWhiteSpace = ( |\r
            | \r
            size pred downTo: 0 Do: [ | :i |\r
                (whiteSpace includes: (at: i)) ifFalse: [ ^ size pred - i ] ].\r
            size).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: casing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         uncapitalize = ( |\r
            | \r
            isEmpty ifTrue: [ ^ self ].\r
            isCapitalized ifFalse: self True: [\r
                copyMutable firstByte: firstByte - capitalizationDifference]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: casing\\x7fModuleInfo: Module: string InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         uncapitalizeAll = ( |\r
            | \r
            copyMutable mapBy: [|:c| c isCapitalized ifFalse: c True: [(c asByte - capitalizationDifference) asCharacter]]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'string' -> () From: ( | {\r
         'Category: padding\\x7fModuleInfo: Module: string InitialContents: InitializeToExpression: (\\'\\\\t\\\\n\\\\r \\')\\x7fVisibility: private'\r
        \r
         whiteSpace = '\\t\\n\\r '.\r
        } | ) \r
\r
\r
\r
 '-- Sub parts'\r
\r
 bootstrap read: 'stringTests' From: 'core'\r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules string postFileIn\r
`;var yo="x: 3. x";var So=` 'Sun-$Revision: 30.20 $'\r
 '\r
Copyright 1992-2016 AUTHORS.\r
See the legal/LICENSE file for license information and legal/AUTHORS for authors.\r
'\r
["preFileIn" self] value\r
\r
\r
 '-- Module body'\r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot'\r
        \r
         vector = bootstrap define: bootstrap stub -> 'globals' -> 'modules' -> 'vector' -> () ToBe: bootstrap addSlotsTo: (\r
             bootstrap remove: 'comment' From:\r
             bootstrap remove: 'directory' From:\r
             bootstrap remove: 'fileInTimeString' From:\r
             bootstrap remove: 'myComment' From:\r
             bootstrap remove: 'postFileIn' From:\r
             bootstrap remove: 'revision' From:\r
             bootstrap remove: 'subpartNames' From:\r
             globals modules init copy ) From: bootstrap setObjectAnnotationOf: bootstrap stub -> 'globals' -> 'modules' -> 'vector' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: globals modules vector.\r
\r
CopyDowns:\r
globals modules init. copy \r
SlotsToOmit: comment directory fileInTimeString myComment postFileIn revision subpartNames.\r
\r
\\x7fIsComplete: '.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         directory <- 'core'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: InitializeToExpression: (_CurrentTimeString)\\x7fVisibility: public'\r
        \r
         fileInTimeString <- '_CurrentTimeString'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot'\r
        \r
         myComment <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         revision <- 'Sun-$Revision: 30.20 $'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'globals' -> 'modules' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         subpartNames <- ''.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         byteVector = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits byteVector.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: bit-wise operations\\x7fComment: bitwise \\"and\\" on another byteVector of the same size\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         && x = ( |\r
            | \r
            bitwiseOperationWith: x Do: [|:b1. :b2| b1 && b2]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         , arg = ( |\r
            | \r
            " NB: copy proto, not receiver -- otherwise, would create a\r
             string if rcvr is a string (but then the result should be old and\r
             canonicalized, and that's undesirable)"\r
            _ByteVectorConcatenate: arg\r
            Prototype: prototypeForCopying\r
            IfFail: [|:error|\r
                     'outOfMemoryError' == error ifTrue: [\r
                         memory allocationFailedBytes: size + arg size.\r
                         ^_ByteVectorConcatenate: arg\r
                          Prototype: prototypeForCopying\r
                     ].\r
                     resend., arg ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         < s = ( |\r
            | -1  = (byteVectorCompare: s IfFail: [^ resend.<  s])).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         = s = ( |\r
            | 0   = (byteVectorCompare: s IfFail: [^ resend.=  s])).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: bit-wise operations\\x7fComment: bitwise \\"xor\\" on another byteVector of the same size\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         ^^ x = ( |\r
            | \r
            bitwiseOperationWith: x Do: [|:b1. :b2| b1 ^^ b2]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asByteVector = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asVMByteVector = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: index IfAbsent: block = ( |\r
            | \r
            byteAt: index IfAbsent: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: index Put: value IfAbsent: block = ( |\r
            | \r
            at: index PutByte: value IfAbsent: block).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: primitive wrappers shared by strings\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         at: index PutByte: value = ( |\r
            | \r
            at: index PutByte: value\r
                     IfAbsent: [error: index printString, ' is absent']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: primitive wrappers shared by strings\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         at: index PutByte: value IfAbsent: block = ( |\r
            | \r
            asVMByteVector _ByteAt: index Put: value IfFail: [ | :error. :name. |\r
                ('badTypeError' == error) &&\r
                [(index asSmallInteger !== index) ||\r
                 [value asSmallInteger !== value]] ifTrue: [\r
                    ^ asVMByteVector at: index asSmallInteger\r
                                PutByte: value asSmallInteger\r
                               IfAbsent: block\r
                ].\r
                if: error IsIndex: block Index: index ElseFailPrim: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bigEndianIntSize: bitSize Signed: bool At: index = ( |\r
            | \r
            [endianDependentServer].\r
            bigEndianIntSize: bitSize Signed: bool At: index \r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bigEndianIntSize: bitSize Signed: bool At: index IfFail: errBlk = ( |\r
            | \r
            [endianDependentServer].\r
            bool ifTrue: [   _BigEndianSignedIntSize: bitSize At: index IfFail: errBlk ]\r
                  False: [ _BigEndianUnsignedIntSize: bitSize At: index IfFail: errBlk ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bigEndianIntSize: bitSize Signed: bool At: index Put: anInt = ( |\r
            | \r
            [endianDependentServer].\r
            bigEndianIntSize: bitSize Signed: bool At: index Put: anInt\r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         bigEndianIntSize: bitSize Signed: bool At: index Put: anInt IfFail: errBlk = ( |\r
            | \r
            [endianDependentServer].\r
            bool ifTrue: [\r
                 _BigEndianSignedIntSize: bitSize At: index Put: anInt IfFail: errBlk.\r
            ] False: [\r
               _BigEndianUnsignedIntSize: bitSize At: index Put: anInt IfFail: errBlk.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: bit-wise operations\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         bitwiseOperationWith: x Do: blk = ( |\r
             r.\r
            | \r
            [size = x size] assert.\r
            r: copySize: size.\r
            bytesDo: [|:b1. :i. b2|\r
              b2: x byteAt: i.\r
              r at: i Put: blk value: b1 With: b2 With: i.\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: primitive wrappers shared by strings\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         byteAt: index = ( |\r
            | \r
            byteAt: index IfAbsent: [error: index printString, ' is absent']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: primitive wrappers shared by strings\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         byteAt: index IfAbsent: block = ( |\r
            | \r
            asVMByteVector _ByteAt: index IfFail: [ | :error. :name. |\r
                ('badTypeError' == error) &&\r
                [index asSmallInteger !== index] ifTrue: [\r
                    ^ asVMByteVector byteAt: index asSmallInteger IfAbsent: block\r
                ].\r
                if: error IsIndex: block Index: index ElseFailPrim: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         byteVectorCompare: s IfFail: fb = ( |\r
            | _ByteVectorCompare: s IfFail: fb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cFloatDouble: bool At: index = ( |\r
            | \r
            cFloatDouble: bool At: index \r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cFloatDouble: bool At: index IfFail: errBlk = ( |\r
            | \r
            _CFloatDouble: bool At: index IfFail: errBlk).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cFloatDouble: bool At: index Put: aFloat = ( |\r
            | \r
            cFloatDouble: bool At: index Put: aFloat \r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cFloatDouble: bool At: index Put: aFloat IfFail: errBlk = ( |\r
            | \r
            _CFloatDouble: bool At: index Put: aFloat IfFail: errBlk.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cIntSize: bitSize Signed: bool At: index = ( |\r
            | \r
            cIntSize: bitSize Signed: bool At: index \r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cIntSize: bitSize Signed: bool At: index IfFail: errBlk = ( |\r
            | \r
            bool ifTrue: [   _CSignedIntSize: bitSize At: index IfFail: errBlk ]\r
                  False: [ _CUnsignedIntSize: bitSize At: index IfFail: errBlk ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cIntSize: bitSize Signed: bool At: index Put: anInt = ( |\r
            | \r
            cIntSize: bitSize Signed: bool At: index Put: anInt\r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         cIntSize: bitSize Signed: bool At: index Put: anInt IfFail: errBlk = ( |\r
            | \r
            bool ifTrue: [\r
                 _CSignedIntSize: bitSize At: index Put: anInt IfFail: errBlk.\r
            ] False: [\r
               _CUnsignedIntSize: bitSize At: index Put: anInt IfFail: errBlk.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Comment: Override clone so that cloning a large byte-vector does the right thing\r
if space overflows. -- dmu 5/04\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         clone = ( |\r
            | cloneBytesPrim: _ByteSize Filler: 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         cloneBytesPrim: n Filler: filler = ( |\r
            | \r
            _CloneBytes: n asSmallInteger Filler: filler IfFail: [|:error|\r
              ('outOfMemoryError' isPrefixOf: error) ifFalse: [\r
                error: error\r
              ] True: [\r
                memory allocationFailedBytes: n.\r
                ^_CloneBytes: n Filler: filler IfFail: raiseError.\r
              ] \r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         cloneSize: n FillingWith: filler = ( |\r
            | \r
            asVMByteVector cloneBytesPrim: n Filler: filler).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'byteVector'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: comparing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         compare: s IfLess: lb Equal: eb Greater: gb = ( | {\r
                 'ModuleInfo: Module: vector InitialContents: FollowSlot'\r
                \r
                 r.\r
                } \r
            | \r
            (\r
                byteVectorCompare: s IfFail: [\r
                    ^ resend.compare: s IfLess: lb Equal: eb Greater: gb\r
                ]\r
            ) compare: 0 IfLess: lb Equal: eb Greater: gb).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | clone).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: range copy primitives\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRangeDstPos: dstPos SrcArray: srcArray SrcPos: srcPos Len: len = ( |\r
            | copyRangeDstPos: dstPos SrcArray: srcArray SrcPos: srcPos Len: len IfFail: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: range copy primitives\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRangeDstPos: dstPos SrcArray: srcArray SrcPos: srcPos Len: len IfFail: errBlk = ( |\r
            | \r
             _CopyByteRangeDstPos: dstPos Src: srcArray SrcPos: srcPos Length: len IfFail: [ | :error. :name |\r
                ('badTypeError' == error) &&\r
                  [(dstPos asSmallInteger !== dstPos) ||\r
                  [(srcPos asSmallInteger !== srcPos) || \r
                  [ len    asSmallInteger !== len    ]]]  ifTrue: [\r
                   ^ _CopyByteRangeDstPos: dstPos   asSmallInteger\r
                                      Src: srcArray \r
                                   SrcPos: srcPos   asSmallInteger\r
                                   Length: len      asSmallInteger\r
                                   IfFail: errBlk ] False: [\r
                   ^ errBlk value: error With: name\r
                ]\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRemoveAll = ( |\r
            | copySize: 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: copying\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize: n FillingWith: x = ( |\r
            | cloneSize: n FillingWith: x).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: copy-down support \\x7fComment: Needed for int32.\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize_4 = ( |\r
            | copySize: 4).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: copy-down support \\x7fComment: Needed for int64.\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize_8 = ( |\r
            | copySize: 8).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: primitive wrappers shared by strings\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         errorMessage = ( |\r
            | _ErrorMessage).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         fillFrom: c = ( |\r
            | with: c Do: [|:v1. :v2. :k1. :k2| at: k1 Put: v2 asByte]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         filler = 0.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         hexPrintString = ( |\r
             r <- ''.\r
             s.\r
            | \r
            bytesDo: [|:b|\r
              s: b hexPrintString.\r
              s: ('00' copySize: 2 - s size), s.\r
              r: r, s.\r
            ].\r
            r).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         littleEndianIntSize: bitSize Signed: bool At: index = ( |\r
            | \r
            littleEndianIntSize: bitSize Signed: bool At: index \r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Retrieving\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         littleEndianIntSize: bitSize Signed: bool At: index IfFail: errBlk = ( |\r
            | \r
            bool ifTrue: [   _LittleEndianSignedIntSize: bitSize At: index IfFail: errBlk ]\r
                  False: [ _LittleEndianUnsignedIntSize: bitSize At: index IfFail: errBlk ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         littleEndianIntSize: bitSize Signed: bool At: index Put: anInt = ( |\r
            | \r
            littleEndianIntSize: bitSize Signed: bool At: index Put: anInt\r
             IfFail: [| :err. :name | primitiveFailedError: err Name: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: C types\\x7fCategory: Storing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         littleEndianIntSize: bitSize Signed: bool At: index Put: anInt IfFail: errBlk = ( |\r
            | \r
            bool ifTrue: [\r
                 _LittleEndianSignedIntSize: bitSize At: index Put: anInt IfFail: errBlk.\r
            ] False: [\r
               _LittleEndianUnsignedIntSize: bitSize At: index Put: anInt IfFail: errBlk.\r
            ].\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'mutableIndexable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototype = ( |\r
            | byteVector).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototypeForCopying = ( |\r
            | \r
            "allows immutable children (strings) to substitute\r
             mutableString"\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: primitive wrappers shared by strings\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         size = ( |\r
            | asVMByteVector _ByteSize).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: unit tests\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         unitTests = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits byteVector unitTests.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> 'parent' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits byteVector unitTests parent.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         assert: b = ( |\r
            | \r
            b value ifFalse: [error: 'assertion failure in byteVector unitTests']).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         assert: x Equals: y = ( |\r
            | \r
            "This method is useful only because it lets you get at the arguments\r
             very easily in the debugger. -- ads, 2/04"\r
            assert: x = y).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'oddball' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         run = ( |\r
            | \r
            testBitwiseOperations.\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> 'unitTests' -> 'parent' -> () From: ( | {\r
         'Category: bitwise operations\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         testBitwiseOperations = ( |\r
            | \r
            assert: byteVector ^^ byteVector\r
            Equals: byteVector.\r
\r
            assert: (1 & 3 & 5 & 7 & 9) asByteVector ^^ (3 & 5 & 7 & 9 & 11) asByteVector\r
            Equals: (2 & 6 & 2 & 14 & 2) asByteVector.\r
\r
            assert: (1 & 3 & 5 & 7 & 9) asByteVector || (3 & 5 & 7 & 9 & 11) asByteVector\r
            Equals: (3 & 7 & 7 & 15 & 11) asByteVector.\r
\r
            assert: (1 & 3 & 5 & 7 & 9) asByteVector && (3 & 5 & 7 & 9 & 11) asByteVector\r
            Equals: (1 & 1 & 5 & 1 & 9) asByteVector.\r
\r
            self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'byteVector' -> () From: ( | {\r
         'Category: bit-wise operations\\x7fComment: bitwise \\"or\\" on another byteVector of the same size\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         || x = ( |\r
            | \r
            bitwiseOperationWith: x Do: [|:b1. :b2| b1 || b2]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> () From: ( | {\r
         'Category: core\\x7fCategory: collections\\x7fCategory: vectors\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         vector = bootstrap setObjectAnnotationOf: bootstrap stub -> 'traits' -> 'vector' -> () From: ( |\r
             {} = 'ModuleInfo: Creator: traits vector.\r
'.\r
            | ) .\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         asVector = ( |\r
            | self).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: index IfAbsent: block = ( |\r
            | \r
            asVector _At: index IfFail: [ | :error. :name. |\r
                ('badTypeError' == error) &&\r
                [index asSmallInteger !== index] ifTrue: [\r
                    ^ asVector at: index asSmallInteger IfAbsent: block\r
                ].\r
                if: error IsIndex: block Index: index ElseFailPrim: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         at: index Put: value IfAbsent: block = ( |\r
            | \r
            asVector _At: index Put: value IfFail: [ | :error. :name. |\r
                ('badTypeError' == error) &&\r
                [index asSmallInteger !== index] ifTrue: [\r
                    ^ asVector at: index asSmallInteger Put: value IfAbsent: block\r
                ].\r
                if: error IsIndex: block Index: index ElseFailPrim: name]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'Comment: Override clone to give memory the right numbers when space overflows.\r
-- dmu 5/04\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         clone = ( |\r
            | clonePrim: _Size Filler: nil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         clonePrim: n Filler: filler = ( |\r
            | \r
            _Clone: n Filler: filler IfFail: [|:error|\r
              'outOfMemoryError' == error ifTrue: [\r
                memory allocationFailed: n.\r
                ^_Clone: n Filler: filler\r
              ] False: [\r
                error: error\r
              ]\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         cloneSize: n = ( |\r
            | asVector clonePrim: n Filler: nil).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         cloneSize: n FillingWith: filler = ( |\r
            | asVector clonePrim: n Filler: filler).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'Category: printing\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         collectionName = 'vector'.\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copy = ( |\r
            | clone).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyAddLast: x = ( |\r
            | (copySize: size succ) at: size Put: x).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'Category: range copy primitives\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         copyRangeDstPos: dstPos SrcArray: srcArray SrcPos: srcPos Len: len = ( |\r
            | copyRangeDstPos: dstPos SrcArray: srcArray SrcPos: srcPos Len: len IfFail: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'Category: range copy primitives\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         copyRangeDstPos: dstPos SrcArray: srcArray SrcPos: srcPos Len: len IfFail: errBlk = ( |\r
            | \r
             _CopyRangeDstPos: dstPos Src: srcArray SrcPos: srcPos Length: len IfFail: [ | :error. :name |\r
                ('badTypeError' == error) &&\r
                  [(dstPos asSmallInteger !== dstPos) ||\r
                  [(srcPos asSmallInteger !== srcPos) || \r
                  [ len    asSmallInteger !== len    ]]]  ifTrue: [\r
                   ^ _CopyRangeDstPos: dstPos   asSmallInteger\r
                                  Src: srcArray \r
                               SrcPos: srcPos   asSmallInteger\r
                               Length: len      asSmallInteger\r
                               IfFail: errBlk ] False: [\r
                   ^ errBlk value: error With: name\r
                ]\r
            ]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copyRemoveAll = ( |\r
            | copySize: 0).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         copySize: n FillingWith: x = ( |\r
            | cloneSize: n FillingWith: x).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'Comment: For literal vectors, this returns a mirror on the method that the\r
literal vector is a part of; for other vectors this fails.\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         methodPointer = ( |\r
            | methodPointerIfFail: raiseError).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'Comment: For literal vectors, this returns a mirror on the method that the\r
literal vector is a part of; for other vectors this fails.\\x7fModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         methodPointerIfFail: b = ( |\r
            | _MethodPointerIfFail: b).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         parent* = bootstrap stub -> 'traits' -> 'mutableIndexable' -> ().\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: private'\r
        \r
         prototype = ( |\r
            | vector).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         randomlyDo: blk = ( |\r
            | \r
            (random permutation: size) do: [|:i| blk value: (at: i) With: i]).\r
        } | ) \r
\r
 bootstrap addSlotsTo: bootstrap stub -> 'traits' -> 'vector' -> () From: ( | {\r
         'ModuleInfo: Module: vector InitialContents: FollowSlot\\x7fVisibility: public'\r
        \r
         size = ( |\r
            | asVector _Size).\r
        } | ) \r
\r
\r
\r
 '-- Side effects'\r
\r
 globals modules vector postFileIn\r
`;var Io={"block.self":Ut,"boolean.self":Ht,"bootstrap.self":qt,"collection.self":Kt,"collector.self":$t,"defaultBehavior.self":Gt,"float.self":Yt,"gui_files/button.self":Xt,"gui_files/canvas.self":Zt,"gui_files/container.self":Qt,"gui_files/label.self":Jt,"gui_files/mixins_gui_superwidget.self":to,"gui_files/mixins_gui_text_widget.self":oo,"gui_files/scrollableContainer.self":eo,"gui_files/test_example.self":io,"gui_files/textInput.self":so,"gui_files/traits_gui_widget.self":lo,"indexable.self":ro,"integer.self":ao,"integerIteration.self":no,"list.self":uo,"nil.self":bo,"number.self":fo,"rootTraits.self":po,"setAndDictionary.self":co,"smallInt.self":mo,"string.self":go,"test.self":yo,"vector.self":So};var At=o=>o.replace(/\r\n?/g,`
`),ht=new Map;for(let[o,t]of Object.entries(Io))ht.set(o,At(t));function xo(o){return o.replace(/\\/g,"/").replace(/^\.\//,"").replace(/^self_files\//,"")}function Ot(o){let t=xo(o),e=ht.get(t);if(e===void 0)throw new f(c(n.FILE_NOT_FOUND,o));return At(e)}function ye(o,t){ht.set(xo(o),At(t))}function Se(){return[...ht.keys()]}var tt=class o{static instanceValue=null;constructor(){o.instanceValue=this}static instance(){return o.instanceValue||new o,o.instanceValue}get_object_string(t){return this.constructObjectString(t.asDict([]),0,0)}constructObjectString(t,e,i){if(i>=C.MAX_OBJECT_DEPTH)return O("<...>","warn");let s=O(`${t.type}: `,"type")+O(this.getIfNonNone("{}",t,"annotation"),"annotation");if(C.USE_ALT_STRING&&t.alt_string)return s;e+=C.TAB_SIZE;let l=t.slots,r=0;for(let p of Object.keys(l)){if(s+=`
`+" ".repeat(e),r>=C.MAX_LIST_LENGTH){s+=O("...","warn");break}s+=this.constructSlotString(p,l[p],e,i),r+=1}s+=`
`+" ".repeat(e);let a;return C.USE_CODE_STRING&&t.code_string?a=`< ${t.code_string} >`:a=this.getIfNonNone("{}",t,"code"),a=a.replace(/\s\s+/g," "),C.LIMIT_CODE&&a.length>this.getTerminalSize()-e&&(a=`${a.slice(0,this.getTerminalSize()-e-4)}...`),s+=O(a,"code"),!a&&Object.keys(l).length===0&&(s+=O("<empty>","warn")),s}constructSlotString(t,e,i,s){let l=e.annotations.join("-");l&&(l=`'${l}' `),C.LIMIT_SLOT_ANNOTATIONS&&l.length>C.MAX_ANNOTATION_SIZE&&(l=`${l.slice(0,C.MAX_ANNOTATION_SIZE)}...' `),C.REMOVE_ANNOTATIONS&&(l="<> "),t=`${t}${e.is_immutable?"= ":". "}`;let r=O(l,"annotation")+O(t,"slot_name"),a=e.value;return a&&typeof a=="object"&&(l.length+t.length<=this.getTerminalSize()?i+=l.length+t.length:(i+=C.TAB_SIZE,r+=`
`+" ".repeat(i)),r+=this.constructObjectString(a,i,s+1)),r}static getIfNonNone(t,e,i,s=""){return i in e&&e[i]!==null&&e[i]!==void 0?t.replace("{}",String(e[i])):s}getIfNonNone(t,e,i,s=""){return o.getIfNonNone(t,e,i,s)}getTerminalSize(){return 120}setColor(t){C.COLOR=t}};var _t="";function ho(){_t=""}function Bt(o){_t+=o}function Fo(){return _t}function F(o){return Array.isArray(o)?o[0]:o}function S(o,t){return Array.isArray(o)?o[t]:t===0?o:void 0}function v(o){return typeof o?.getValue=="function"?o.getValue():o?.value}function Co(o,t){return(o%t+t)%t}function To(o,t){return o<0&&t>0||o>0&&t<0?Co(o,t)-t:Co(o,t)}function Et(o){let t=Math.floor(o),e=o-t;return e<.5?t:e>.5?t+1:t%2===0?t:t+1}var Ie=1<<29,Rt=(1<<30)-1;function Mo(o){let t=(o&Ie)!==0,e=o&Rt;return t&&(e+=~Rt),e}function xe(o,t,e){return(i,s)=>{let l=F(s);if(!(i instanceof b)||!(l instanceof b))throw new f(c(n.INVALID_PRIMITIVE_OPERANDS,o,i,l));return e(t(i.getValue(),l.getValue()))}}function he(o,t){return(e,i)=>{let s=S(i,0),l=S(i,1);if(!(e instanceof b)||!(s instanceof b)){if(l instanceof g)return l.passKeywordMessage("value:With:",[new m("badTypeError"),new m(o)]);throw new f(c(n.INVALID_PRIMITIVE_OPERANDS,o,e,s))}return t(e,i)}}function Fe(o,t,e){return(i,s)=>{let l=F(s);if(!(i instanceof y)||!(l instanceof y||l instanceof b))throw new f(c(n.INVALID_PRIMITIVE_OPERANDS,o,i,l));return e(t(i.getValue(),v(l)))}}function Ce(o,t){return(e,i)=>{let s=S(i,0),l=S(i,1);if(!(e instanceof y)||!(s instanceof y||s instanceof b)){if(l instanceof g)return l.passKeywordMessage("value:With:",[new m("badTypeError"),new m(o)]);throw new f(c(n.INVALID_PRIMITIVE_OPERANDS,o,e,s))}return t(e,i)}}function Me(o,t){return e=>{if(!(e instanceof y))throw new f(c(n.BAD_TYPE_ERROR,o));return new y(t(e.getValue()))}}function ve(o,t){return(e,i)=>e instanceof y?t(e,i):S(i,0).passKeywordMessage("value:With:",[new m("badTypeError"),new m(o)])}function Ft(o){return o&&Array.isArray(o.indexable)?o.indexable:void 0}function Pt(o,t){let e=v(S(t,0)),i=S(t,1),s=o.clone();for(s.indexable=o.indexable.slice(0,e);s.indexable.length<e;)s.indexable.push(i);return s}function nt(o,t,e,i){try{return o(t,e)}catch(s){if(s instanceof f)return S(e,i).passUnaryMessage("value");throw s}}var we=1,vo=new WeakMap;function wo(o){let t=2166136261;for(let e=0;e<o.length;e++)t^=o.charCodeAt(e),t=Math.imul(t,16777619);return t|0}function Te(o){if(o instanceof b)return o.getValue()===-1?-2:o.getValue();if(o instanceof y)return o.getValue();if(o instanceof m)return wo(o.getValue());if(o instanceof W)return wo(o.indexable.map(e=>String(e)).join(","));let t=vo.get(o);return t===void 0&&(t=we++,vo.set(o,t)),t}function ko(o,t){if(!(o instanceof m))throw new f(c(n.INVALID_PRIMITIVE_OPERANDS,"_RunScript",o,t));let i=Ot(o.getValue()).trim().split(`
`),s=J(M.getLobby()),l="",r=!1,a;for(let p=0;p<i.length;p++){r?l=i[p]:(l+=" "+i[p],r=!0);try{a=s.interpret(K(l))}catch(T){if(T instanceof I){if(p+1===i.length)throw T;r=!1}else throw T}}return a}function ke(o,t){try{return ko(o,(t??[]).slice(0,-1))}catch(e){if(e instanceof f&&S(t,0)instanceof g)return S(t,0).passUnaryMessage("value");throw e}}function Vo(o){let t=[];for(let i of o.keys())(o.get(i).value?.code===null||o.get(i).value?.code===void 0)&&t.push(new m(i));let e=J(M.getLobby()).interpret(K("vector clone"));return e.indexable=t,e}function Ve(o){let t=[];for(let i of o.slots.keys()){let s=o.slots.get(i).value;if(s?.code){let l=i,r=[...s.argSlots.keys()],a=s.codeString??"",p=a.split("|"),T=i.split(":");if(!(p.length>1&&p[1].includes(":"))&&i[i.length-1]!==":"&&r.length===1)l+=" "+r[0];else if(r.length>0){l="";for(let w=0;w<T.length-1;w++)l+=T[w]+": "+r[w]+" "}t.push(new g({slots:new Map([["name",new d("name",new m(l))],["code",new d("code",new m(a))]])}))}}let e=J(M.getLobby()).interpret(K("vector clone"));return e.indexable=t,e}var at=new Map;function u(o,t){at.set(o,t)}var Ae=[["_IntNE:",(o,t)=>o!==t,o=>x(o)],["_IntLT:",(o,t)=>o<t,o=>x(o)],["_IntLE:",(o,t)=>o<=t,o=>x(o)],["_IntEQ:",(o,t)=>o===t,o=>x(o)],["_IntGT:",(o,t)=>o>t,o=>x(o)],["_IntGE:",(o,t)=>o>=t,o=>x(o)],["_IntAdd:",(o,t)=>o+t,o=>new b(o)],["_IntSub:",(o,t)=>o-t,o=>new b(o)],["_IntMul:",(o,t)=>o*t,o=>new b(o)],["_IntDiv:",(o,t)=>o/t>0?Math.floor(o/t):Math.ceil(o/t),o=>new b(o)],["_IntMod:",To,o=>new b(o)],["_IntArithmeticShiftLeft:",(o,t)=>Mo(o<<(t&31)),o=>new b(o)],["_IntArithmeticShiftRight:",(o,t)=>o>>(t&31),o=>new b(o)],["_IntLogicalShiftLeft:",(o,t)=>Mo(o<<(t&31)),o=>new b(o)],["_IntLogicalShiftRight:",(o,t)=>(o&Rt)>>(t&31),o=>new b(o)],["_IntOr:",(o,t)=>o|t,o=>new b(o)],["_IntAnd:",(o,t)=>o&t,o=>new b(o)],["_IntXor:",(o,t)=>o^t,o=>new b(o)]];for(let[o,t,e]of Ae){let i=xe(o,t,e);u(o,i),u(o+"IfFail:",he(o,i))}u("_IntAsFloat",o=>{if(!(o instanceof b))throw new f(c(n.BAD_TYPE_ERROR,"_IntAsFloat"));return new y(o.getValue())});var Oe=[["_FloatAdd:",(o,t)=>o+t,o=>new y(o)],["_FloatSub:",(o,t)=>o-t,o=>new y(o)],["_FloatMul:",(o,t)=>o*t,o=>new y(o)],["_FloatDiv:",(o,t)=>o/t,o=>new y(o)],["_FloatMod:",To,o=>new y(o)],["_FloatNE:",(o,t)=>o!==t,o=>x(o)],["_FloatLT:",(o,t)=>o<t,o=>x(o)],["_FloatLE:",(o,t)=>o<=t,o=>x(o)],["_FloatEQ:",(o,t)=>o===t,o=>x(o)],["_FloatGT:",(o,t)=>o>t,o=>x(o)],["_FloatGE:",(o,t)=>o>=t,o=>x(o)]];for(let[o,t,e]of Oe){let i=Fe(o,t,e);u(o,i),u(o+"IfFail:",Ce(o,i))}var _e=[["_FloatCeil",o=>Math.ceil(o)],["_FloatFloor",o=>Math.floor(o)],["_FloatRound",o=>Et(o)],["_FloatTruncate",o=>Math.trunc(o)]];for(let[o,t]of _e){let e=Me(o,i=>t(i));u(o,e),u(o+"IfFail:",ve(o,e))}u("_FloatAsInt",o=>{if(!(o instanceof y))throw new f(c(n.BAD_TYPE_ERROR,"_FloatAsInt"));return new b(Et(o.getValue()))});u("_FloatAsIntIfFail:",(o,t)=>o instanceof y?new b(Et(o.getValue())):F(t).passKeywordMessage("value:With:",[new m("badTypeError"),new m("_FloatAsInt")]));u("_AddSlots:",(o,t)=>{let e=F(t);for(let[i,s]of e.slots)o.slots.set(i,s);for(let[i,s]of e.parentSlots)o.parentSlots.set(i,s);return o.guiRepresentation&&J(M.getLobby()).interpret(K("canvas")).passKeywordMessage("fillOutlinerSlots:Object:",[o.guiRepresentation,o]),o});u("_RemoveSlot:",(o,t)=>{let e=F(t).getValue(),i=!1;return o.slots.has(e)?(o.slots.delete(e),i=!0):o.parentSlots.has(e)&&(o.parentSlots.delete(e),i=!0),i&&o.guiRepresentation&&J(M.getLobby()).interpret(K("canvas")).passKeywordMessage("fillOutlinerSlots:Object:",[o.guiRepresentation,o]),o});u("_Assignment:Value:",(o,t)=>{let e=S(t,0);if(!(e instanceof m))throw new f(c(n.INVALID_PRIMITIVE_OPERANDS,"_Assignment:Value:",o,t));return o.setSlot(e.getValue(),S(t,1)),o});u("_Eq:",(o,t)=>{let e=F(t);return o.constructor!==e?.constructor?x(!1):o instanceof b?x(o.getValue()===e.getValue()):o instanceof m?x(o.toString()===e.toString()):o instanceof y?x(o.getValue()===e.getValue()):x(o===e)});u("_RunScript",ko);u("_RunScriptIfFail:",ke);u("_IdentityHash",o=>new b(Te(o)));u("_IsStringIfFalse:",(o,t)=>o instanceof m?o:F(t).passUnaryMessage("value"));u("_Clone",o=>o instanceof b||o instanceof y||o instanceof m?o:o.clone());u("_Define:",(o,t)=>{let e=F(t);if(o instanceof b||e instanceof b)throw new f(c(n.BAD_TYPE_ERROR,"_Define:"));if(o instanceof y||e instanceof y)throw new f(c(n.BAD_TYPE_ERROR,"_Define:"));return o.copySlotsOf(e),o});u("_GetSlot:",(o,t)=>{let e=F(t);if(!(e instanceof m))throw new f(c(n.INVALID_PRIMITIVE_OPERANDS,"_GetSlot:",o,t));let i=e.getValue();if(o.slots.has(i))return o.slots.get(i).value;if(o.parentSlots.has(i))return o.parentSlots.get(i).value;let s=new g;return s.name=i,o.slots.set(i,new d(i,s)),s});u("_CurrentTimeString",()=>new m(new Date().toString()));u("_ThrowError:",(o,t)=>{let e=F(t);if(o instanceof m&&e?.getValue?.()==="cannot modify an immutable string")throw new f(n.IMMUTABLE_ERROR);let i=tt.instance().get_object_string(e);throw new f(c(n.GENERIC_ERROR,i))});u("_Print",o=>(Bt(tt.instance().get_object_string(o)),o));u("_GetDataSlotsAsVector",o=>Vo(o.slots));u("_GetParentSlotsAsVector",o=>Vo(o.parentSlots));u("_GetMethodSlotsAsVector",o=>Ve(o));u("_RunCodeInContext:",(o,t)=>{let e=F(t).getValue(),i=new g;return i.parentSlots.set("self",new d("self",o,!0)),K(e).interpret(i)});u("_CallMethodByProxy:Arguments:",(o,t)=>{let e=S(t,0).getValue(),i=S(t,1);try{return o[e](i)}catch{throw new f(c(n.PROXY_ERROR,e))}});u("_SetGUIRepresentation:",(o,t)=>(o.guiRepresentation=F(t),o));u("_GetGUIRepresentation",o=>o.guiRepresentation?o.guiRepresentation:M.getLobby().parentSlots.get("globals").value.passUnaryMessage("nil"));u("_GetName",o=>new m(o.getName()));u("_Clone:Filler:",(o,t)=>Pt(o,t));u("_At:",(o,t)=>{let e=Ft(o),i=v(F(t));return e[i<0?e.length+i:i]});u("_At:Put:",(o,t)=>{let e=Ft(o),i=v(S(t,0));return e[i<0?e.length+i:i]=S(t,1),o});u("_Size",o=>{let t=Ft(o);if(!t)throw new f(c(n.BAD_TYPE_ERROR,"_Size"));return new b(t.length)});u("_SizeIfFail:",(o,t)=>{let e=Ft(o);return e?new b(e.length):F(t).passKeywordMessage("value:With:",[new m("badTypeError"),new m("_Size")])});u("_CopyRangeDstPos:Src:SrcPos:Length:",(o,t)=>{let e=v(S(t,0)),i=S(t,1),s=v(S(t,2)),l=v(S(t,3));return o.indexable.splice(e,l,...i.indexable.slice(s,s+l)),o});u("_ByteSize",o=>{if(!(o instanceof _))throw new f(c(n.BAD_TYPE_ERROR,"_ByteSize"));return new b(o.indexable.length)});u("_ByteAt:",(o,t)=>{let e=v(F(t)),i=o.indexable;return i[e<0?i.length+e:e]});u("_ByteAt:IfFail:",(o,t)=>nt((e,i)=>{let s=v(F(i));if(!(e instanceof _))throw new f(c(n.BAD_TYPE_ERROR,"_ByteAt:"));return e.indexable[s]},o,t,1));u("_ByteAt:Put:",(o,t)=>{let e=v(S(t,0)),i=o.indexable;return i[e<0?i.length+e:e]=S(t,1),o});u("_ByteAt:Put:IfFail:",(o,t)=>nt((e,i)=>{let s=v(S(i,0));if(!(e instanceof _))throw new f(c(n.BAD_TYPE_ERROR,"_ByteAt:Put:"));return e.indexable[s]=S(i,1),e},o,t,2));u("_CloneBytes:Filler:",(o,t)=>Pt(o,t));u("_CloneBytes:Filler:IfFail:",(o,t)=>nt((e,i)=>Pt(e,i),o,t,2));u("_ByteVectorConcatenate:Prototype:",(o,t)=>{let e=F(t).indexable,s=S(t,1).clone();return s.indexable=o.indexable.concat(e),s});u("_ByteVectorConcatenate:Prototype:IfFail:",(o,t)=>nt((e,i)=>{let s=S(i,0).indexable,r=S(i,1).clone();return r.indexable=e.indexable.concat(s),r},o,t,2));u("_ByteVectorCompare:",(o,t)=>{let e=F(t),i=o.indexable.map(r=>v(r)),s=e.indexable.map(r=>v(r)),l=Math.min(i.length,s.length);for(let r=0;r<l;r++){if(i[r]>s[r])return new b(1);if(i[r]<s[r])return new b(-1)}return i.length>s.length?new b(1):i.length<s.length?new b(-1):new b(0)});u("_ByteVectorCompare:IfFail:",(o,t)=>nt((e,i)=>{let s=F(i),l=e.indexable.map(p=>v(p)),r=s.indexable.map(p=>v(p)),a=Math.min(l.length,r.length);for(let p=0;p<a;p++){if(l[p]>r[p])return new b(1);if(l[p]<r[p])return new b(-1)}return l.length>r.length?new b(1):l.length<r.length?new b(-1):new b(0)},o,t,1));u("_CopyByteRangeDstPos:Src:SrcPos:Length:",(o,t)=>{let e=v(S(t,0)),i=S(t,1),s=v(S(t,2)),l=v(S(t,3));return o.indexable.splice(e,l,...i.indexable.slice(s,s+l)),o});u("_StringCanonicalize",o=>{if(o instanceof m)return o;throw new f(c(n.BAD_TYPE_ERROR,"_StringCanonicalize"))});u("_StringPrint",o=>{if(!(o instanceof m))throw new f(c(n.BAD_TYPE_ERROR,"_StringPrint"));return Bt(o.getValue()),o});for(let[o,t]of Array.from(at.entries()))!o.endsWith("IfFail:")&&!at.has(o+"IfFail:")&&at.set(o+"IfFail:",t);zt(at);var ot=class{lobby;constructor(t){this.lobby=t??new M}interpret(t){let e=new g;return e.parentSlots.set("self",new d("self",this.lobby,!0)),e.declaredCtx=this.lobby,t.interpret(e)}initializeBootstrap(){let t=new N,e=["bootstrap","rootTraits","nil","boolean","block","smallInt","integer","defaultBehavior","integerIteration","number","collector","collection","list","vector","indexable","string","float","setAndDictionary","gui_files/mixins_gui_text_widget","gui_files/traits_gui_widget","gui_files/mixins_gui_superwidget","gui_files/canvas","gui_files/button","gui_files/container","gui_files/label","gui_files/textInput","gui_files/scrollableContainer"];for(let i of e)this.interpret(t.parse(`'self_files/${i}.self' _RunScript.`))}};jt(o=>new N().parse(o),o=>new ot(o));function Be(o){let t=/\\(d|o)[0-9]{3}/,e=t.exec(o);for(;e;){let i=e[1]==="d"?Number.parseInt(e[0].slice(2),10):Number.parseInt(e[0].slice(2),8);if(i>255)throw new I(c(n.INVALID_ESCAPE_CHARACTER,e[0]));o=o.replace(e[0],"\\x"+i.toString(16)),e=t.exec(o)}return o}function Re(o){return o.replace(/\\\?/g,"?")}function Ee(o){let t="";for(let e=0;e<o.length;e++){let i=o[e];if(i!=="\\"){t+=i;continue}let s=o[++e];if(s==="x"){t+=String.fromCharCode(Number.parseInt(o.slice(e+1,e+3),16)),e+=2;continue}t+={t:"	",b:"\b",n:`
`,f:"\f",r:"\r",v:"\v",a:"\x07",0:"\0","\\":"\\","'":"'",'"':'"',"?":"?"}[s]??s}return t}var Ao="0.1.0",Pe="lobby _AddSlots: (| scheduler = (| parent* = lobby. isRunning = (| | false) |) |).",Ct=null;function De(o){return Ct||(Ct=(async()=>{o.onProgress?.(0);let t=new ot;t.initializeBootstrap();let e=new N;return t.interpret(e.parse(Pe)),o.onProgress?.(1),{interpreter:t,parser:e,queue:Promise.resolve()}})().catch(t=>{throw Ct=null,t})),Ct}function ze(o){if(o instanceof b)return String(o.getValue());if(o instanceof y)return xt(o.getValue());if(o instanceof m)return`'${o.getValue()}'`;if(o instanceof $)return"true";if(o instanceof G)return"false";try{let t=o.passUnaryMessage("printString");if(t instanceof m){let e=t.getValue();if(e.length<=160)return e}}catch{}return null}function Ne(o,t){ho();let e=performance.now(),i=null,s=[],l=0;try{let a=o.interpreter.interpret(o.parser.parse(t));i=ze(a)}catch(a){s=[a instanceof Error?a.message:String(a)],l=1}let r=Fo();return{stdout:r,stderr:"",output:r,errors:s,exitCode:l,result:i,durationMs:Math.round(performance.now()-e)}}async function Le(o={}){let t=await De(o),e=!1;return{ready:!0,version:Ao,run(i,s){if(e)return Promise.reject(new Error("This Self interpreter has been disposed."));if(typeof i!="string")return Promise.reject(new Error("run() needs the Self source as its first argument."));let l=t.queue.then(()=>Ne(t,i));return t.queue=l.catch(()=>{}),l},dispose(){e=!0}}}return zo(We);})();
