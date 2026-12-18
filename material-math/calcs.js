/* Shared by build.js (Node) and the browser. Every formula on the site lives here. */
(function (root) {
  'use strict';

  function r(n, d) { var p = Math.pow(10, d == null ? 2 : d); return Math.round(n * p) / p; }
  function up(n) { return Math.ceil(n - 1e-9); }
  function f(n, d) { return r(n, d).toLocaleString('en-US'); }
  function h(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pl(n, one, many) { return f(n, 0) + ' ' + (n === 1 ? one : (many || one + 's')); }

  function L(def) { return { id: 'length', label: 'Length', unit: 'ft', def: def }; }
  function W(def) { return { id: 'width', label: 'Width', unit: 'ft', def: def }; }

  // Loose-fill materials share one shape: volume first, then weight and bags.
  function fill(o) {
    return {
      slug: o.slug, name: o.name, title: o.title, blurb: o.blurb, kind: 'outdoor',
      project: o.project, q: o.q, notes: o.notes, gear: o.gear,
      inputs: [L(10), W(10), { id: 'depth', label: o.depthLabel || 'Depth', unit: 'in', def: o.depth }],
      variant: {
        id: 'depth', col: o.depthLabel || 'Depth', values: o.depths,
        show: function (x) { return x + ' in'; },
        phrase: function (x) { return ' at ' + x + ' in ' + (o.depthLabel ? 'thick' : 'deep'); }
      },
      compute: function (v) {
        var area = v.length * v.width, cf = area * v.depth / 12, yd = cf / 27;
        var tons = o.tons ? yd * o.tons : 0;
        var rows = [['Volume', f(yd) + ' cubic yards (' + f(cf, 1) + ' cu ft)']];
        if (o.tons) rows.push(['Weight', f(tons) + ' tons (at ' + o.tons + ' tons per cubic yard)']);
        (o.bags || []).forEach(function (b) { rows.push([b.each + ' bags', pl(up(cf / b.cuft), 'bag')]); });
        var extra = f(yd * 1.1) + ' cubic yards';
        if (o.tons) extra = o.headTons ? f(tons * 1.1) + ' tons' : extra + ' (' + f(tons * 1.1) + ' tons)';
        else if (o.bags) extra += ' (' + pl(up(cf * 1.1 / o.bags[0].cuft), 'bag') + ' at ' + o.bags[0].each + ')';
        rows.push(['With 10% extra', extra]);
        var alt = o.tons ? f(tons) + ' tons'
          : pl(up(cf / o.bags[0].cuft), 'bag') + ' at ' + o.bags[0].each + ' each';
        var head = f(yd) + ' cubic yards of ' + o.noun;
        if (o.headTons) { head = f(tons) + ' tons of ' + o.noun; alt = f(yd) + ' cubic yards'; }
        var dims = v.length + ' × ' + v.width + ' × ' + v.depth;
        var steps = [
          'Area: ' + v.length + ' ft × ' + v.width + ' ft = ' + f(area) + ' sq ft',
          'Volume: ' + dims + ' in ÷ 12 = ' + f(cf, 1) + ' cu ft',
          'Cubic yards: ' + dims + ' ÷ 12 ÷ 27 = ' + f(yd)
        ];
        if (o.tons) steps.push('Tons: ' + dims + ' ÷ 12 ÷ 27 × ' + o.tons + ' = ' + f(tons));
        return { head: head, alt: alt, rows: rows, steps: steps, extra: extra };
      }
    };
  }

  var calcs = [
    fill({
      slug: 'concrete', name: 'Concrete', title: 'Concrete Calculator', noun: 'concrete', project: 'slab',
      blurb: 'Cubic yards and bags of concrete for a slab, patio or footing.',
      q: function (s) { return 'How much concrete do I need for a ' + s + ' slab?'; },
      depth: 4, depths: [4, 5, 6], depthLabel: 'Thickness',
      bags: [{ each: '80 lb', cuft: 0.6 }, { each: '60 lb', cuft: 0.45 }],
      notes: [
        'An 80 lb bag of premixed concrete makes about 0.6 cu ft, and a 60 lb bag about 0.45 cu ft.',
        'Most patios and walkways are poured 4 in thick. Driveways and slabs that carry vehicles are usually 5 to 6 in.',
        'Order about 10% more than the exact volume to cover uneven ground and spillage. Above roughly 1 cubic yard, ready-mix delivery is usually easier than mixing bags.'
      ],
      gear: ['concrete mixer', 'concrete float', 'concrete edger tool']
    }),
    fill({
      slug: 'gravel', name: 'Gravel', title: 'Gravel Calculator', noun: 'gravel', project: 'area',
      blurb: 'Cubic yards and tons of gravel for a driveway, path or base layer.',
      q: function (s) { return 'How much gravel do I need for a ' + s + ' area?'; },
      depth: 4, depths: [2, 4, 6], tons: 1.4, bags: [{ each: '0.5 cu ft', cuft: 0.5 }],
      notes: [
        'Gravel weighs about 1.4 tons per cubic yard on average. The real figure runs from about 1.2 to 1.7 depending on the stone and how wet it is, so check with your supplier.',
        'A 2 in layer suits a decorative path, 4 in is common for a driveway top layer, and 6 in is typical for a compacted base.'
      ],
      gear: ['landscape fabric', 'garden rake', 'wheelbarrow']
    }),
    fill({
      slug: 'mulch', name: 'Mulch', title: 'Mulch Calculator', noun: 'mulch', project: 'bed',
      blurb: 'Cubic yards and bags of mulch for garden beds.',
      q: function (s) { return 'How much mulch do I need for a ' + s + ' bed?'; },
      depth: 3, depths: [2, 3, 4], bags: [{ each: '2 cu ft', cuft: 2 }],
      notes: [
        'Bagged mulch is usually sold in 2 cu ft bags, so one cubic yard is 13.5 bags.',
        'A depth of 2 to 3 in is enough to hold moisture and block most weeds. Go to 4 in only for coarse bark, and keep mulch a few inches away from trunks and stems.'
      ],
      gear: ['landscape fabric', 'mulch fork', 'garden edging']
    }),
    fill({
      slug: 'topsoil', name: 'Topsoil', title: 'Topsoil Calculator', noun: 'topsoil', project: 'area',
      blurb: 'Cubic yards, tons and bags of topsoil for lawns and raised beds.',
      q: function (s) { return 'How much topsoil do I need for a ' + s + ' area?'; },
      depth: 4, depths: [2, 4, 6], tons: 1.1, bags: [{ each: '0.75 cu ft', cuft: 0.75 }],
      notes: [
        'Topsoil weighs about 1.1 tons per cubic yard. Wet or clay-heavy soil is heavier.',
        'Use about 2 in to top-dress, 4 to 6 in for a new lawn, and more for raised beds. Soil settles, so adding 10% is sensible.'
      ],
      gear: ['garden rake', 'wheelbarrow', 'soil test kit']
    }),
    fill({
      slug: 'sand', name: 'Sand', title: 'Sand Calculator', noun: 'sand', project: 'area',
      blurb: 'Cubic yards, tons and bags of sand for paver beds, sandboxes and leveling.',
      q: function (s) { return 'How much sand do I need for a ' + s + ' area?'; },
      depth: 2, depths: [1, 2, 4], tons: 1.35, bags: [{ each: '0.5 cu ft', cuft: 0.5 }],
      notes: [
        'Dry sand weighs about 1.35 tons per cubic yard. A 50 lb bag holds roughly 0.5 cu ft.',
        'A paver bedding layer is normally 1 in of sand over a compacted gravel base.'
      ],
      gear: ['hand tamper', 'screed board', 'polymeric sand']
    }),
    fill({
      slug: 'asphalt', name: 'Asphalt', title: 'Asphalt Calculator', noun: 'asphalt', project: 'driveway',
      blurb: 'Tons of hot-mix asphalt for a driveway or parking area.',
      q: function (s) { return 'How much asphalt do I need for a ' + s + ' driveway?'; },
      depth: 3, depths: [2, 3, 4], depthLabel: 'Thickness', tons: 1.96, headTons: true,
      notes: [
        'Compacted hot-mix asphalt weighs about 145 lb per cubic foot, which is 1.96 tons per cubic yard.',
        'Residential driveways are commonly paved 2 to 3 in thick over a gravel base. Your contractor may quote a different density for their mix.'
      ],
      gear: ['asphalt sealer', 'driveway squeegee', 'asphalt crack filler']
    }),
    {
      slug: 'sod', name: 'Sod', title: 'Sod Calculator', kind: 'outdoor', project: 'lawn',
      blurb: 'Rolls and pallets of sod for a new lawn.',
      q: function (s) { return 'How much sod do I need for a ' + s + ' lawn?'; },
      inputs: [L(10), W(10), { id: 'roll', label: 'Roll size', unit: 'sq ft', def: 10 }],
      compute: function (v) {
        var area = v.length * v.width, need = area * 1.05;
        var rolls = up(need / v.roll), pallets = up(need / 450);
        return {
          head: pl(rolls, 'roll') + ' of sod', alt: f(need) + ' sq ft including 5% for cuts',
          rows: [['Lawn area', f(area) + ' sq ft'], ['With 5% for cuts', f(need) + ' sq ft'],
            ['Rolls', pl(rolls, 'roll') + ' of ' + v.roll + ' sq ft'], ['Pallets', pl(pallets, 'pallet') + ' of 450 sq ft']],
          steps: ['Area: ' + v.length + ' ft × ' + v.width + ' ft = ' + f(area) + ' sq ft',
            'Add 5% for cuts: ' + f(area) + ' × 1.05 = ' + f(need) + ' sq ft',
            'Rolls: ' + f(need) + ' ÷ ' + v.roll + ' = ' + f(rolls, 0) + ' (rounded up)']
        };
      },
      notes: ['A standard sod roll is 2 ft × 5 ft, which covers 10 sq ft. A pallet usually covers about 450 sq ft, but this varies by farm.',
        'Lay sod within a day of delivery and water it straight away.'],
      gear: ['lawn roller', 'sod cutter knife', 'starter fertilizer']
    },
    {
      slug: 'pavers', name: 'Pavers', title: 'Paver Calculator', kind: 'outdoor', project: 'patio',
      blurb: 'How many pavers or bricks for a patio or walkway.',
      q: function (s) { return 'How many pavers do I need for a ' + s + ' patio?'; },
      inputs: [L(10), W(10), { id: 'pl', label: 'Paver length', unit: 'in', def: 8 }, { id: 'pw', label: 'Paver width', unit: 'in', def: 4 }],
      compute: function (v) {
        var area = v.length * v.width, per = 144 / (v.pl * v.pw), n = up(area * per * 1.05);
        return {
          head: pl(n, 'paver'), alt: f(per) + ' per sq ft, including 5% for cuts',
          rows: [['Patio area', f(area) + ' sq ft'], ['Pavers per sq ft', f(per)],
            ['Exact count', f(up(area * per), 0)], ['With 5% for cuts', f(n, 0)]],
          steps: ['Area: ' + v.length + ' ft × ' + v.width + ' ft = ' + f(area) + ' sq ft',
            'Pavers per sq ft: 144 ÷ (' + v.pl + ' in × ' + v.pw + ' in) = ' + f(per),
            'Count: ' + f(area) + ' × 144 ÷ (' + v.pl + ' × ' + v.pw + ') × 1.05 = ' + f(n, 0) + ' (rounded up)']
        };
      },
      notes: ['A standard brick paver is 4 in × 8 in, so 4.5 cover one square foot.',
        'Allow 5% extra for a simple layout and 10% for herringbone or curved edges.'],
      gear: ['rubber mallet', 'paver edging', 'polymeric sand']
    },
    {
      slug: 'paint', name: 'Paint', title: 'Paint Calculator', kind: 'room', project: 'room',
      blurb: 'Gallons of paint for the walls of a room.',
      q: function (s) { return 'How much paint do I need for a ' + s + ' room?'; },
      inputs: [L(12), W(12), { id: 'height', label: 'Ceiling height', unit: 'ft', def: 8 }, { id: 'coats', label: 'Coats', unit: '', def: 2, whole: true }],
      variant: { id: 'height', col: 'Ceiling height', values: [8, 9, 10],
        show: function (x) { return x + ' ft'; }, phrase: function (x) { return ' with ' + x + ' ft ceilings'; } },
      compute: function (v) {
        var coats = Math.max(1, Math.round(v.coats));
        var area = 2 * (v.length + v.width) * v.height, gal = area * coats / 350;
        var q = Math.max(1, up(gal * 4)), g = Math.floor(q / 4), qt = q % 4;
        var buy = (g ? pl(g, 'gallon') : '') + (g && qt ? ' + ' : '') + (qt ? pl(qt, 'quart') : '');
        return {
          head: buy + ' of paint', alt: f(area) + ' sq ft of wall, ' + pl(coats, 'coat'),
          rows: [['Wall area', f(area) + ' sq ft'], ['Paint needed', f(gal) + ' gallons'], ['To buy', buy]],
          steps: ['Wall area: 2 × (' + v.length + ' ft + ' + v.width + ' ft) × ' + v.height + ' ft = ' + f(area) + ' sq ft',
            'Coverage: one gallon covers about 350 sq ft',
            'Paint: ' + f(area) + ' × ' + coats + ' ÷ 350 = ' + f(gal) + ' gallons']
        };
      },
      notes: ['This counts all four walls and does not subtract doors or windows, which leaves a small margin. Subtract about 20 sq ft per door and 15 sq ft per window for a tighter figure.',
        'One gallon covers about 350 sq ft per coat on smooth, primed walls. Textured or unprimed surfaces take more.'],
      gear: ['paint roller kit', 'painters tape', 'drop cloth']
    },
    {
      slug: 'drywall', name: 'Drywall', title: 'Drywall Calculator', kind: 'room', project: 'room',
      blurb: 'Sheets of 4×8 drywall for the walls and ceiling of a room.',
      q: function (s) { return 'How many sheets of drywall do I need for a ' + s + ' room?'; },
      inputs: [L(12), W(12), { id: 'height', label: 'Ceiling height', unit: 'ft', def: 8 }],
      variant: { id: 'height', col: 'Ceiling height', values: [8, 9, 10],
        show: function (x) { return x + ' ft'; }, phrase: function (x) { return ' with ' + x + ' ft ceilings'; } },
      compute: function (v) {
        var walls = 2 * (v.length + v.width) * v.height, ceil = v.length * v.width;
        var wOnly = up(walls * 1.1 / 32), all = up((walls + ceil) * 1.1 / 32);
        return {
          head: pl(all, 'sheet') + ' of 4×8 drywall', alt: 'walls and ceiling, including 10% waste',
          rows: [['Wall area', f(walls) + ' sq ft'], ['Ceiling area', f(ceil) + ' sq ft'],
            ['Walls only', pl(wOnly, 'sheet')], ['Walls and ceiling', pl(all, 'sheet')]],
          steps: ['Wall area: 2 × (' + v.length + ' ft + ' + v.width + ' ft) × ' + v.height + ' ft = ' + f(walls) + ' sq ft',
            'Ceiling area: ' + v.length + ' ft × ' + v.width + ' ft = ' + f(ceil) + ' sq ft',
            'Add 10% waste: ' + f(walls + ceil) + ' × 1.1 = ' + f((walls + ceil) * 1.1) + ' sq ft',
            'Sheets: ' + f((walls + ceil) * 1.1) + ' ÷ 32 sq ft per sheet = ' + f(all, 0) + ' (rounded up)']
        };
      },
      notes: ['A 4 ft × 8 ft sheet covers 32 sq ft. Doors and windows are not subtracted, because the offcuts rarely save a whole sheet.',
        'For 9 ft ceilings, 4×12 sheets hung horizontally or 54 in wide sheets reduce the number of joints.'],
      gear: ['drywall screw gun', 'drywall taping knife set', 'drywall t-square']
    },
    {
      slug: 'tile', name: 'Tile', title: 'Tile Calculator', kind: 'room', project: 'room',
      blurb: 'How many floor tiles for a room, including waste.',
      q: function (s) { return 'How many tiles do I need for a ' + s + ' room?'; },
      inputs: [L(12), W(12), { id: 'tile', label: 'Tile size (square)', unit: 'in', def: 12 }],
      variant: { id: 'tile', col: 'Tile size', values: [12, 18, 24],
        show: function (x) { return x + ' × ' + x + ' in'; }, phrase: function (x) { return ' using ' + x + ' in tiles'; } },
      compute: function (v) {
        var area = v.length * v.width, each = v.tile * v.tile / 144, n = up(area * 1.1 / each);
        return {
          head: pl(n, 'tile'), alt: f(area * 1.1, 1) + ' sq ft including 10% waste',
          rows: [['Floor area', f(area) + ' sq ft'], ['Area per tile', f(each) + ' sq ft'],
            ['Exact count', f(up(area / each), 0)], ['With 10% waste', f(n, 0)]],
          steps: ['Area: ' + v.length + ' ft × ' + v.width + ' ft = ' + f(area) + ' sq ft',
            'One tile: ' + v.tile + ' in × ' + v.tile + ' in ÷ 144 = ' + f(each) + ' sq ft',
            'Tiles: ' + f(area) + ' × 1.1 × 144 ÷ (' + v.tile + ' × ' + v.tile + ') = ' + f(n, 0) + ' (rounded up)']
        };
      },
      notes: ['Allow 10% waste for a straight layout and 15% for a diagonal layout or a room with many cuts.',
        'Buy all the tile at once so it comes from the same production batch and the shade matches.'],
      gear: ['tile cutter', 'tile spacers', 'notched trowel']
    },
    {
      slug: 'flooring', name: 'Flooring', title: 'Flooring Calculator', kind: 'room', project: 'room',
      blurb: 'Square feet and boxes of laminate, vinyl plank or hardwood.',
      q: function (s) { return 'How much flooring do I need for a ' + s + ' room?'; },
      inputs: [L(12), W(12), { id: 'box', label: 'Box coverage', unit: 'sq ft', def: 20 }],
      variant: { id: 'box', col: 'Box coverage', values: [20, 24, 30],
        show: function (x) { return x + ' sq ft'; }, phrase: function () { return ''; } },
      compute: function (v) {
        var area = v.length * v.width, need = area * 1.1, boxes = up(need / v.box);
        return {
          head: f(need) + ' sq ft of flooring', alt: pl(boxes, 'box', 'boxes') + ' of ' + v.box + ' sq ft',
          rows: [['Floor area', f(area) + ' sq ft'], ['With 10% waste', f(need) + ' sq ft'],
            ['Boxes', pl(boxes, 'box', 'boxes') + ' of ' + v.box + ' sq ft']],
          steps: ['Area: ' + v.length + ' ft × ' + v.width + ' ft = ' + f(area) + ' sq ft',
            'Add 10% waste: ' + f(area) + ' × 1.1 = ' + f(need) + ' sq ft',
            'Boxes: ' + f(need) + ' ÷ ' + v.box + ' = ' + f(boxes, 0) + ' (rounded up)']
        };
      },
      notes: ['Box coverage is printed on the carton and usually falls between 18 and 30 sq ft. Enter the figure for the product you are buying.',
        'Keep a spare box for future repairs, since product lines are often discontinued.'],
      gear: ['flooring installation kit', 'underlayment', 'pull bar']
    }
  ];

  function render(res) {
    return '<p class="answer">' + h(res.head) + '</p>' + (res.alt ? '<p class="alt">' + h(res.alt) + '</p>' : '') +
      '<table>' + res.rows.map(function (x) {
        return '<tr><th scope="row">' + h(x[0]) + '</th><td>' + h(x[1]) + '</td></tr>';
      }).join('') + '</table>' +
      '<p class="how">How it is worked out</p><ol>' + res.steps.map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ol>';
  }

  var bySlug = {};
  calcs.forEach(function (c) { bySlug[c.slug] = c; });
  var MM = { calcs: calcs, bySlug: bySlug, render: render };

  if (typeof module !== 'undefined' && module.exports) module.exports = MM;
  else root.MM = MM;
})(this);
