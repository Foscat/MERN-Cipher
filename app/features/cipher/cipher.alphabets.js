/**
 * @file app/features/cipher/cipher.alphabets.js
 * @description Server-only alphabet sets migrated from the original Enigma cipher.
 *
 * Keep this module out of the React client. Public API responses should expose
 * labels and IDs only, never the raw alphabet strings or substitution maps.
 */

const crypto = require("node:crypto");

// --- Alphabet sets ---
const baseASet = [
  'Q1w,V`nTi6+DG$g&H}kostbUZ[l5"Od\n' +
    "Ic 39Wqu];Nv{Aj_)0<\r!PBmR-aF2JM'L%Cx74#Y(Xzye?^*f@h.8~pES:=Kr>/",
  "=%(k@ud!p\rPxI_lsC;v07bh?G^*LrH`W3V{)1$E.jMFBO,9A'J:U<STDQg\"amqi>5o/N}z2eYctZ& ~yK[#\n" +
    "]fR+-864nXw",
  "Dr4P8AdCk*fFYt_hX]uex2Zc69l;E>!(&mnS<gW?#\r-5i}w1%/jqVvp.K\"3RoGUz^Tb'{ 7aQ`sy~BMN=\n" +
    "@IHO,)J:L+[$0",
  "KMylr+WUOA<d$*4w(xL,>[G5f@/t9_3!0hgTQE.H6pb^iI-C;7YzZSq%De]2J}{~u=:8vm&V\n" +
    "RX?kP1B)nj#FN`c ao'\"\rs",
  "ntw*$JV\n" +
    "YDacj-QM%N_0/bGq5 <>;+H:3.S1x\"'\rFo=X8^9f~u{(hUBpRe,z[)`m@&#ZrlLATIy!Ki?6Os72g4}]PEdCkWv",
];
const baseBSet = [
  "~4^/!zodNnQ,La(1<_=+WVSx\rO-{ek#3HU9bYv:A2h}&G0@l'u`\")DT[F8\n" +
    "ji5s6mKEcwt?RZ%q XBpy*;f>M.$]7rgCPJI",
  "R2ya!Qir3mGBl0PJ`cE~7>s?M4Afpj/\"]+kXIewW-.g\r${,(%1vCO_D#T ;q6F*So[K=Lt5^dNVz'@YZhHb&)9x8:n}<uU\n",
  '{NwdLg&=u_v2}?cm-j+X>[sfq).FoIM"PxDWl3]%G9\n' +
    "AyC<t'1~ea^; hB4S57p/8HEi!ZnOkK*Tz6r:VJQR0@b(U\r$,#`Y",
  "}Vz {+hro<1_&4^yYD=LG`jI(2bcE\rAJk0O]s'e[Bu5g7,anl\"83dxS>TQPw9X)R\n" +
    "6qH-vtM!;.pF@i%KZW$~C?N:#/f*Um",
  "T47j9$bl.@_1EOy'Q3[e`f%{L^Ng>}iquMWa#hx](Dm8d I=RSY+!nzt5H-\r\"UBAs<&XZ,\n" +
    "w?)K*/J2k~;Gv0o:cpVFPC6r",
];
const baseCSet = [
  "r=Z)G]0e\rMSJ1qaE*#+d{%b$~DyLVs8RH>6?9Fp[-2i^}lU \n" +
    "Yw</W4@`vPnONgKBto7Q\".X'T,j_uI&;3m:Ahxcz(kf!C5",
  '@5Vz0ch&q,#1=.$mE-?g2Ro jCpT4YdG%X]>i_e{:aKPbWx)*vU}^[ALH6sMl/Q!"rOw7fnBZ\rIuy8JSD<~;\n' +
    "9t+N`k(F'3",
  "Ds>E3+ux'_/q7:ej$ [Nwl1.PAm{ndBGrR^0b\"fzJWIOvc%Xyhk`2@StY(<L,5Z8C!Vi]6#*\r\n" +
    "?)-M94&}HgFQp;oUa=~TK",
  "sCiw]\r#!-on\n" +
    "1,E $?)+*K{Sc5U=x}ve~ZIkt;A6g9b/0z_D'T>B&H^MWPfpJ[7Y<@XG`3hOLQr\"Rjym4a%V.Nul2q(dF:8",
  "Vgzq]@%LS^{IkP_ot&#*6\n" +
    " CwjrT8bD)uG/?B'.RUlE~4m},sAM;Y!N[cxeZ`\r:(QiyX<3+=v\"p17>ad9W2F$JhnK-O05fH",
];
const baseDSet = [
  "DrcoaEAnIH{+t?wxX!FV<@>qigk$#WvS[*Obfm]:&Y=;(~ CBRj-Z\n" +
    ",GdUMT8%14_'y3l0PhQ7^zu}6/\"s`J)5p2.\rL9eKN",
  "hRpcn\rt/;Ux_slT]3ygr5v0NWo=`H>u#S)mzIjAOwei^{qL7Db!k@4$P'+8(.2\n" +
    '<Q?fF*V9,[}-Zd1& G~MYa":KXE%JB6C',
  "z0mXe<YVW~81Qb5u,rE/i:=Awp?@{$hgxGRlv`kIDUq%3JC}72-_!;]H[otK46(sPaZ#F.^\"9n&cf N+\rdS'*y\n" +
    "jTMLB>O)",
  "3Ny$IpD9;'Gwv#O-W @^nsulbdQUx}R]YV_,E1/ZgX%0rC8e24~5i([zF`=Hj>6o{M.\n" +
    'qJmK&":?B)7h<\rcPfA*+t!TaLSk',
  '1V$l0#{;K8+F/w!ayvqHQ9L*,m@fI6bZ B\r:x4J.=d3)?YAhM(ON2XDG&g}WnCu"~`>]zeURT_^Eri7[j\n' +
    "kt%Sp'-oPs<5c",
];
const baseESet = [
  "muRx9 0]W_>8/<d,{U2:J[;q7#5F1-afS!=OQY+T@I~kyw$Mgncj&3GNXDs.?Hr\n" +
    "Bi'v(KpP4Vh\rb)zoLl^E}6ZCe*\"tA%`",
  "sz7$@MK+CiL>w0hx`JAo{WtF~]dGQ1\"S6VcD;er?n)9[ya-H'pj=. %IlgBkZTRbPf!/v3(*,8U&q:O<u_5#XYE}4\r2Nm\n" +
    "^",
  'XoH ZL"k<I5*V][q+>(srDp:yvd2%N1{j.UF`;E\n' +
    "'wugOaAn8,zJ6etM3SQ#K/lC!97@?f0_Y=i\rGWT$)4}xRB&cPb^h-~m",
  "p#t~/}&.%FHaCKA2dwN3QyvBnh!5Pg\r6-ToUi1zk8s 7bMe`r(+\n" +
    `'mSf)q=?<cJ>VR{;xO]EY,I*Zl@j[GLW"9u:4D^X$0_`,
  "Bq<lK\ro/c+@e\n" +
    "^?3}XD6'i]SCY$VJx9F2Nmb*_yh0-8.!nv~4 k(UEWpr`j[;{u:gt#,dAzPIL7ZsO5HfMTQ\"R%1>aG&)=w",
];

function cryptoShuffleArray(values) {
  const shuffled = [...values];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = crypto.randomInt(0, index + 1);
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled;
}

function randomizeAlphabetString(alphabet = "") {
  return cryptoShuffleArray(Array.from(alphabet)).join("");
}

function randomizeAlphabetSet(alphabetSet = []) {
  const randomizedChars = alphabetSet.map((alphabet) => randomizeAlphabetString(alphabet));
  return cryptoShuffleArray(randomizedChars);
}

const aSet = randomizeAlphabetSet(baseASet);
const bSet = randomizeAlphabetSet(baseBSet);
const cSet = randomizeAlphabetSet(baseCSet);
const dSet = randomizeAlphabetSet(baseDSet);
const eSet = randomizeAlphabetSet(baseESet);

const v1 = aSet;

const v2 = bSet;
const v3 = cSet;
const v4 = dSet;
const v5 = eSet;
const v6 = [...v2, ...v1];
const v7 = [...v1, ...v3, ...v2];
const v8 = [...v4, ...v2, ...v1, ...v3];
const v9 = [...v5, ...v1, ...v3, ...v4, ...v3];
const alphabets = cryptoShuffleArray([v1, v2, v3, v4, v5, v6, v7, v8, v9]);


const encryptionTags = Array.from({ length: alphabets.length }, (_, index) => `[EN_V${index + 1}]`);

const alphabetCatalog = {
  "enigma-legacy": {
    id: "enigma-legacy",
    label: "Enigma Adaptive Rotating Set",
    description: "Per-process randomized rotating symbol alphabets used by Enigma.",
    alphabets,
    encryptionTags,
  },
};

function getAlphabetCatalog() {
  return alphabetCatalog;
}

function getAlphabetDefinition(alphabetId = "enigma-legacy") {
  return alphabetCatalog[alphabetId] || null;
}

function getPublicAlphabetOptions() {
  return Object.values(alphabetCatalog).map((definition) => ({
    id: definition.id,
    label: definition.label,
    description: definition.description,
    versionCount: definition.alphabets.length,
  }));
}

module.exports = {
  getAlphabetCatalog,
  getAlphabetDefinition,
  getPublicAlphabetOptions,
};
