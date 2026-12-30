// Region 1 maps. Each letter is one tile; see SOLID for what blocks the way.
export const SOLID = new Set([...'TfbpmhDwrFBv#txk~LMqWAn']);
export const MAPS = {
  village: {
    name: 'Evenmere', music: 'village', biome: 'field',
    rows: `
TTTTTTTTTTTT::TTTTTTTTTTTT
TTT.........::..........TT
TT..rrrr....::....rrrr..TT
T...rrrr.*..::....rrrr...T
T...hwDh....::....hDwh...T
T.....:.....::.....:.....T
T..*..::::::::::::::...*.T
T........*..::...........T
T..fffff....::......,,...T
T..f,,,f..::::::...,,,,..T
T..f,,,...::::::....,,...T
T..fffff..::::::.........T
T........*::::::.....rrrrT
T.....::::::::::::...rrrrT
T.rrrr:....::.....:..hDwhT
T.rrrr:....::.....::::...T
T.hDwh:..*.::............T
T..:..:....::......*..~~~T
T..::::....::........~~~~T
TTTTTTTTTTT::TTTTTTTTTTTTT` },
  river: {
    name: 'The Brown River', music: 'field', biome: 'river',
    rows: `
mmmmmmmmmmmm##::##mmmmmmmmmmmm
mmmmTT..mmm.##::##.mmm..TTmmmm
mmTT........##::##........TTmm
mT............::............Tm
T...FF..FF....::....*.......,T
T...FF..FF.*..::.......TT..,,T
T.............::......TTTT.,,T
T..:::::::::::::....*...TT...T
T........*....::.............T
T.............::.........*...T
kkkkkkkkkkkkkk==kkkkkkkkkkkkkk
kkkkkkkkkkkkkk==kkkkkkkkkkkkkk
T.............::.............T
T..,,,........::......*......T
T.,,,,,...*...::.............T
::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::
T.............::.....TT......T
T...*.........::....TTTT..*..T
TT............::.....TT.....TT
TTTTTTTT......::......TTTTTTTT
TTTTTTTTTTTTTT::TTTTTTTTTTTTTT` },
  keep: {
    name: 'The Twin Cells', music: 'keep', biome: 'keep', dark: true,
    rows: `
vvvv######SS######vvvv
vvvv#t####cc####t#vvvv
vvvv#_____cc_____#vvvv
vvvv#____cccc____#vvvv
vvvv#____cccc____#vvvv
vvvv#____cccc____#vvvv
vvvv#p___cccc___p#vvvv
vvvv######cc######vvvv
########t#cc#t########
#__B___#__cc__#___B__#
#__B______cc______B__#
#__B___#__cc__#___B__#
########__cc__########
########__cc__########
#t____###_cc_###____t#
#_________cc_________#
#_____###_cc_###_____#
##########cc##########
####t_____cc_____t####
####______________####
####______________####
####______cc______####
##########cc##########
##########SS##########` },
  hall: {
    name: 'The Hall of Kinds', music: 'hall', biome: 'hall',
    rows: `
##########SS##########
#LLLLLt###cc###tLLLLL#
#lllllll##cc##lllllll#
#lllllll##cc##lllllll#
#lllllllllcclllllllll#
#lllllll##cc##lllllll#
##########cc##########
#LLLLLt###cc###tLLLLL#
#lllllll##cc##lllllll#
#lllllll##cc##lllllll#
#lllllllllcclllllllll#
#lllllll##cc##lllllll#
##########cc##########
#LLLLLLtllcclltLLLLLL#
#lllllllllcclllllllll#
#lllllllllcclllllllll#
##########cc##########
##########SS##########` },
  cavern: {
    name: 'The Sunken Caverns', music: 'cave', biome: 'cave', dark: true,
    rows: `
MMMMMMMMMMMSSMMMMMMMMMMM
MMMMMMMMMMMddMMMMMMMMMMM
MMMMMMMddddddddddMMMMMMM
MMMMMMqddddddddddqMMMMMM
MMMMMMMddddddddddMMMMMMM
MMMMMMMMMMMddMMMMMMMMMMM
WWWWWWWWWWW==WWWWWWWWWWW
WWWWWWWWWWW==WWWWWWWWWWW
WWWWWWWWWWW==WWWWWWWWWWW
MMMddddddMMddMMddddddMMM
MMddddddddddddddddddddMM
MMqddddddddddddddddddqMM
MMMdddddMMMddMMMdddddMMM
MMMMMMMMMMMddMMMMMMMMMMM
MMdddddddMMddMMdddddddMM
MMddddddddddddddddddddMM
MMdddddddMMddMMdddddddMM
MMMqddMMMMMddMMMMMddqMMM
MMMMMMMMMMddddMMMMMMMMMM
MMMMMMMMMMddddMMMMMMMMMM
MMMMMMMMMMMddMMMMMMMMMMM
MMMMMMMMMMMSSMMMMMMMMMMM` },
  arena: {
    name: 'The Duel Arena', music: 'arena', biome: 'arena',
    rows: `
AAAAAAAAAAASSAAAAAAAAAAA
AAAnAAAAnAAccAAnAAAAnAAA
AAAssssssssccssssssssAAA
AAsssssssssccsssssssssAA
AAsssssssssccsssssssssAA
AAssssssssssssssssssssAA
AAssssssssssssssssssssAA
AAAssssssssssssssssssAAA
AAAAAAAAAAAccAAAAAAAAAAA
AnAAAAAnAAAccAAAnAAAAAnA
A_________AccA_________A
A__________cc__________A
A_________AccA_________A
AAAAAAAAAAAccAAAAAAAAAAA
TT.........::.........TT
T....*.....::....*.....T
TT.........::.........TT
TTTTTTTTTTT::TTTTTTTTTTT` },
  forest: {
    name: 'The Stag Forest', music: 'forest', biome: 'forest',
    rows: `
TTTTTTTTTTTTT::TTTTTTTTTTTTT
TTT.....TTTTT::TTTTT.....TTT
TT.......TTT.::.TTT.......TT
TT.,,....T...::...T....,,.TT
T..,,....::::::::::....,,..T
TT.......T...::...T.......TT
TTT.....TT...::...TT.....TTT
TTTTTTTTTT.*.::.*.TTTTTTTTTT
TTTTTTTTTTTTT::TTTTTTTTTTTTT
TT.......TTTT::TTTT.......TT
T...*.....TT.::.TT.....*...T
..........::::::::..........
T.....*...TT.::.TT...*.....T
TT.......TTTT::TTTT.......TT
TTTTTTTTTTTTT::TTTTTTTTTTTTT
TTTTTTT..............TTTTTTT
TTTTT.......,,,,.......TTTTT
TTTT.......,,,,,,.......TTTT
TTTTT..................TTTTT
TTTTTTT..............TTTTTTT
TTTTTTTTTTTTT::TTTTTTTTTTTTT
TTTTTTTTTTTTTSSTTTTTTTTTTTTT` },
  port: {
    name: 'The Port of Bargains', music: 'port', biome: 'port',
    rows: `
TTTTTTTTTTTTTTTTTTTTTTTTTTTT
T..rrrr.....rrrr....rrrr...T
T..rrrr.....rrrr....rrrr...T
T..hwDh.....hDwh....hwDh...T
T..........................T
T..........................T
T....*...............*.....T
::::::::::::::::::::::::::::
::::::::::::::::::::::::::::
T............::............T
T............::............T
~~~~~~~~~~~~~==~~~~~~~~~~~~~
~~~=======~~~==~~~=======~~~
~~~======================~~~
~~~=======~~~==~~~=======~~~
~~~~~~~~~~~~~==~~~~~~~~~~~~~
~~~~~~~~============~~~~~~~~
~~~~~~~~============~~~~~~~~
~~~~~~~~============~~~~~~~~
~~~~~~~~~~~~~SS~~~~~~~~~~~~~` },
  marsh: {
    name: 'The Living Marsh', music: 'marsh', biome: 'marsh',
    rows: `
WWWWWWWWWWWWWWWWWWWWWWWWWW
WWWWWWyySSyyWWWWWWWWWWWWWW
WWWWyyyyyyyyyyWWWWWWWWWWWW
WWWyyyyyyyyyyyyWWWyyyyWWWW
WWWyyyyyyyyyyyyWWWyyyyyWWW
WWWWyyyyyyyyyyWWWyyyyyyWWW
WWWWWWyyyyWWWWWWWyyyyyWWWW
WWWWWWWyyWWWWWWWWWyyWWWWWW
WWWWWWWyyWWWWWWWWWyyWWWWWW
WWWWyyyyyyyWWWWyyyyyyyyyyy
WWWyyyyyyyyyyyyyyyyyyyyyyy
WWWyyyyyyyyyWWWWyyyyyyyyWW
WWWWWyyyyWWWWWWWWWyyyWWWWW
WWWWWWyyWWWWWWWWWWyyWWWWWW
WWWWWWyyWWWWWWWWWyyyyWWWWW
WWWWyyyyyyWWWWWWyyyyyyWWWW
WWWWyyyyyyWWWWWWyyyyyyWWWW
WWWWWyyyyWWWWWWWWyyyyWWWWW
WWWWWWWWWWWWWWWWWWWWWWWWWW` },
  city: {
    name: 'The Council City', music: 'city', biome: 'city',
    rows: `
###########SS###########
######t____cc____t######
######_____cc_____######
######_____cc_____######
######_____cc_____######
######t____cc____t######
###########cc###########
T..rrrr....::....rrrr..T
T..rrrr....::....rrrr..T
T..hwDh....::....hDwh..T
T.....:::::::::::::....T
T..*..:::::::::::::..*.T
::::::::::::::::::::::::
::::::::::::::::::::::::
T.....:::::::::::::....T
T..,,.....::::......,,.T
T.,,,,.............,,,.T
T......................T
TTTTTTTTTTTTTTTTTTTTTTTT` },
  tower: {
    name: 'The Mirror Tower', music: 'tower', biome: 'tower',
    rows: `
##########SS##########
####t_____cc_____t####
####______cc______####
####______cc______####
####t_____cc_____t####
##########cc##########
#t______#_cc_#______t#
#_______#_cc_#_______#
#_________cc_________#
#_______#_cc_#_______#
#########_cc_#########
#t______#_cc_#______t#
#_______#_cc_#_______#
#_________cc_________#
#_______#_cc_#_______#
##########cc##########
#t________cc________t#
#_________cc_________#
#_________cc_________#
##########SS##########` },
  crossroads: {
    name: 'The Crossroads', music: 'star', biome: 'star',
    rows: `
xxxxxxxxxxxxxxx
xxxxxaaaaaxxxxx
xxxaaaaaaaaaxxx
xxaaaaaaaaaaaxx
xxaaaaaaaaaaaxx
xxaaaaaaaaaaaxx
xxaaaaaaaaaaaxx
xxxaaaaaaaaaxxx
xxxxxaaaaaxxxxx
xxxxxxaaaxxxxxx
xxxxxxSSSxxxxxx
xxxxxxxxxxxxxxx` },
  overlook: {
    name: 'The Star-Forge', music: 'star', biome: 'star',
    rows: `
xxxxxxxxxxxxxxxx
xxxxxxaaaaxxxxxx
xxxxaaaaaaaaxxxx
xxxaaaaaaaaaaxxx
xxxaaaaaaaaaaxxx
xxxaaaaaaaaaaxxx
xxxxaaaaaaaaxxxx
xxxxxxaaaaxxxxxx
xxxxxxxaaxxxxxxx
xxxxxxxaaxxxxxxx
xxxxxxxaaxxxxxxx
xxxxxxxSSxxxxxxx
xxxxxxxxxxxxxxxx` },
  inside: {
    name: 'Inside the Star-Forge', music: 'star', biome: 'star',
    rows: `
xxxxxxxxxxxxxxxxxx
xxxxxxaaaaaaxxxxxx
xxxxxxaaaaaaxxxxxx
xxxxxxxxaaxxxxxxxx
xxxxxaaaaaaaaxxxxx
xxxaaaaaaaaaaaaxxx
xxaaaaaaaaaaaaaaxx
xxaaaaaaaaaaaaaaxx
xxaaaaaaaaaaaaaaxx
xxxaaaaaaaaaaaaxxx
xxxxxaaaaaaaaxxxxx
xxxxxxxaaaaxxxxxxx
xxxxxxxxSSxxxxxxxx
xxxxxxxxxxxxxxxxxx` },
};
for (const m of Object.values(MAPS)) { m.rows = m.rows.trim().split('\n'); m.w = m.rows[0].length; m.h = m.rows.length; }
