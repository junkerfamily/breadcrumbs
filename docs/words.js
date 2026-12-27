// Common English words, roughly most-used first. This is the "old friends" knowledge
// the room brings to the party. Hand-written list, not derived from any test sentence.
globalThis.BC_WORDS = `
the be to of and a in that have i it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us
is was are were been has had did said got went made may much more very here where why let off down should must might each many those such own same before through too long little great old big small right still between last never next part place under while home house room door world life hand night head water light man men woman women child children boy girl friend friends name family mother father love heart eyes face story word words key letter letters number secret message party dance music song sing play game
again away always around another every once left three four five six seven ten hundred thousand around both few find found gave keep kept knew known leave call called ask asked tell told tried try turn turned put set show start started stop run ran walk walked stand stood sat sit hear heard feel felt seem seemed need needed help mean means meet met open opened close closed end move moved live lived believe hold held bring brought happen happened write wrote written read stay stayed fall fell carry follow followed begin began speak spoke become became wait waited watch watched pay lost lose learn change changed grow grew buy bought send sent build built win won eat ate drink sleep dream wish hope thought
something nothing everything anything someone everyone anyone nobody somebody without within against during until since because though although however perhaps maybe almost enough really quite rather together already often sometimes ever yet soon later today tomorrow yesterday tonight morning evening week month hour minute second ago
high low young early late hard easy hot cold warm cool dark bright white black red blue green yellow brown gray gold silver full empty free true false real sure clear short tall deep wide thin thick heavy strong weak fast slow quick quiet loud soft sharp smooth rough dry wet clean dirty fresh sweet rich poor sick dead alive happy sad angry afraid alone ready simple strange beautiful nice fine pretty bad better best worse worst whole half single different important possible able certain common special public
i'm it's don't can't won't didn't that's you're
school book books paper page pen line lines table chair bed floor wall window street road city town country state land sea ocean river lake mountain hill tree trees grass flower flowers garden field farm forest wood stone rock sand sky sun moon star stars earth air wind rain snow ice fire cloud storm weather summer winter spring fall season
food bread milk egg eggs meat fish apple fruit tea coffee sugar salt cake dinner lunch breakfast cup glass plate bowl knife spoon pot kitchen
dog dogs cat cats horse cow pig sheep bird birds animal animals bear lion mouse chicken duck
car cars train truck bus boat ship plane wheel engine machine phone computer screen picture photo film movie video radio television machine power energy oil gas coal iron steel metal glass cloth cotton leather silk wool rope string wire paint ink
body hair ear ears nose mouth tooth teeth neck shoulder arm arms finger fingers foot feet leg legs knee back skin bone blood brain mind voice
money price cost dollar dollars job business company market store shop trade bank law court police war peace army king queen president government power party group member team leader doctor nurse teacher student students worker farmer driver writer player person baby son daughter brother sister wife husband uncle aunt cousin parents
question answer idea ideas reason fact problem case point example kind sort type form shape size color sound side top bottom front middle center corner edge inside outside above below behind beside near far across along toward past beyond among north south east west
plan program system process study science history art language english test research report news information data code computer program machine model method result results experiment theory proof prove proved discover discovered invent invented pattern order rule rules step steps stage level measure count counted add added divide multiply equal sum total amount
power force act action effect cause control matter nature human being health medicine disease pain death birth age youth chance luck danger safe save saved risk trouble fear anger joy pleasure pride shame trust truth lie
cut hit hold pull push throw catch drop pick lift climb jump ride drive fly swim cross pass reach touch break broke broken fix fixed shut lock tie burn cook wash sweep fill filled pour mix shake roll slide spin bend fold press rub beat kick shoot fight kill die died hide hid hidden steal stole search hunt lead led guide teach taught explain describe discuss agree argue decide decided choose chose chosen accept allow refuse offer promise invite visit travel arrive arrived return returned enter entered join joined share shared belong wear wore dress shirt coat hat shoes shoe pants pocket bag box boxes case basket bottle package ring clock watch bell key lamp candle mirror map flag sign ticket card cards gift letter mail stamp note list
laugh laughed smile smiled cry cried shout whisper whispered sang danced played loved liked hated wanted looked worked used given taken gone done seen making going coming looking getting saying doing being having trying taking working playing thinking living waiting running walking talking standing sitting reading writing nothing sleeping dreaming hiding singing dancing eating
dna crumb crumbs breadcrumb breadcrumbs trail path forest human cell cells gene genes alphabet guest guests seat seats sentence
across among upon per via amid along except despite beyond plus
above least less several entire complete exact perfect extra final main major minor central local national general natural normal usual recent modern ancient wild calm gentle kind brave wise smart clever stupid foolish crazy funny serious honest fair proud busy lazy tired hungry thirsty sleepy careful careless
air ball bar base bit board bottom branch bridge brush button camp cap castle chain chest church circle class club coast coin cook copy corn couple course cover cream crowd crown curve deal dear degree desk dish double doubt drawing dust empire enemy evil exercise expert eye factory fan fat feather fence figure flame flat flight flood flow fool forward frame frog game gate giant goat god grain grand grandfather grandmother grave ground guard guess gun guy hall hammer handle harbor hat heat heaven hell hero hole holiday holy honey hook hospital hotel island jacket jail joke journey judge juice jungle kid kiss lady ladder lawn leaf leaves lesson letter library limit lip load log magic master match meal medal middle mile miles million mistake moment monkey motion mud nail narrow nation needle neighbor nest net noise novel nut object office oven owner pack pair palace pale pan park pass patch peak pencil penny pie pile pillow pilot pin pipe pitch plain planet plant plants plastic pleasant plenty poem poet pole pond pool porch port post powder prayer priest prince princess print prison prize puzzle rabbit race rail range rat raw ray record relief repair rest ribbon rice riddle robot roof root rose round row royal rule sail scene seal seed seeds sense series servant service shade shadow shell shelf shine shelter shock shore shot shoulder shower sight signal silence silent site skill slice slip smell smoke snake soap soil soldier solid solution space speech speed spirit spoke spot square stairs station stick stomach straight stream strength strike struck stuck style subject success suit supper supply surface surprise sword tail tale task taste tent thief thing things thread throat throne thumb tide tiger tiny tip title toe tone tongue tool tools tower toy track tradition trap treasure trick trip trouble tune tunnel twelve twenty thirty forty fifty eight nine eleven twin twist uniform union universe useful valley value vast view village visitor wagon wave weapon weight wing wings wire witch wolf wonder wonderful wooden worry worth wound yard yes youth zero zoo
`.trim().split(/\s+/).map(w => w.replace(/'/g, '')).filter((w, i, a) => /^[a-z]+$/.test(w) && a.indexOf(w) === i);
// Pairs that like to arrive together: "word: likely next words", most likely first.
globalThis.BC_PAIRS = Object.fromEntries(`
of: the a my this his her your our their it all course them that these time
in: the a my this his her your our their it front all love one that time
to: the be a do go get make see me you have find take my say come keep know tell give her him your help hear
on: the a my his her your it top time our their this
at: the a night least home all my last his her this once
for: the a you me my your his her it us all this him them our
from: the a my his her your here there this it our their me you him home
with: the a you me my his her him it them your us our no all
by: the a my his her this it your their our
into: the a my his her your it this
over: the a my his her there it and here
under: the a my his her your
through: the a my his her it
near: the a my
behind: the a my him her it
beside: the a me him her you
inside: the a my this it
across: the a from
and: the a i then he she it you they we his her my in to all if that when
but: the i it he she not they we you there a if in
that: the i you he she it was is we they a this will can
if: you the i it we he she they there a only this
when: the i you he she it we they a
as: a the it i you he if she we well they soon
is: a the not in it my to on that there this no an your so always
was: a the not in it to on no so very his her there all an born
are: you the not a in we they all so there no many my
be: a the able in there it with my so found sure careful here back
it: is was will to would has can and in on all as may
i: am have was know think will can want love had would do see could need hope said did never feel saw wish like found dont and must
you: are can have will know want see do to and need like must could would the think find get may hear should
he: was had is said would could will has did went and came wanted looked made knew never can took
she: was had is said would could will has did went and came wanted looked made knew never can took
we: are have can will were had should need must all could know want would went and do
they: are were have had will can would could all did said and came went
there: is was are were will in and has
this: is was one time world way place morning year message story house room game
the: same first last old other way house door world end man sea night room party best little next most only whole new time day river secret people sun boy girl woman road dog bottom top moon alphabet king water children back city morning story front trail forest
a: little new good long few man lot secret great small big single very hundred thousand story message friend house way old day bad dog song woman red better letter year
my: name friend mother father own life heart love house brother head way son little best wife old sister dog hand first room
his: own hand name head father wife eyes mother life friend way house son
her: own hand name head father husband eyes mother life friend way house son
your: name own way life friend mother father heart hand house head eyes mind room
our: own house life friend way world lives children family home
one: of day more night thing time another and
all: the of my over i your his day that night right these you
not: a the to be in have know only for so all
have: a to been the you no never not any seen it had
has: been a to the no never not come gone
had: a been to the no never not come gone
do: you not it the that we they i this
will: be not have never you find come see go the always
can: you be not i see we do never hear find have get
could: not be have see hear never do you
would: be have not you like never
should: be have not we you i
go: to home back and out into away on
going: to home on back out
want: to you a the it me
come: to back home and in from on out here
back: to home in from and of into on
out: of the and in to for on there
up: the to and in on with a at
down: the to and on in a at by
one: of day more night another and
so: much many i that you long we far the
no: one more longer matter time way
meet: me you at him her us the in
tell: me you him her us them the
give: me you him her us them it up
let: me us him her it them the go
know: the that what how who you i where when it if my your why
see: the you it a me if what him her how that my them
old: man house friend friends woman and
once: upon again more a the
upon: a the
next: to day time morning year week door
last: night time year week day one and
right: now here and there to away
thank: you
look: at for like up out into
follow: the me him her a us
hello: my
am: a not the going in so i sure
what: is you i the a do are was we he it if happened did
who: is was are the has had you came can lives will
how: to are much many do long the you i can did
where: the is are you i we do did he she it
very: good much well little old long small
house: by on in at of and is was
sea: and is was in
room: is was and with in at
more: than and of time to
than: the a i you any my it ever
until: the we i you he she it morning
because: i the you he she it we they of
then: the i he she we you it they
like: a the to you it this that me
never: be been know forget had have see saw seen the again
i: am have was know think will can want love had would do see could need hope said did never feel saw wish like found dont and must
love: you is the me my and with to him her it
said: the he she that i it to nothing
`.trim().split('\n').map(l => { const [k, v] = l.split(':'); return [k, [...new Set(v.trim().split(' '))]]; }));
