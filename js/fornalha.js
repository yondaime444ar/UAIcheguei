// Campo de turbulência contínuo com cinco escalas, reutilizado durante toda a passagem.
const volta = Math.PI * 2;
const limitar = (n) => Math.max(0, Math.min(1, n));
const curva = (n) => n * n * (3 - 2 * n);
const misturar = (a, b, p) => a + (b - a) * p;
const indice = (x, y) => (x & 255) + ((y & 255) << 8);
let textura;
function turbulencia() {
    const campo = new Float32Array(65536);
    const valores = new Float32Array(65536);
    for (let passo = 32, peso = 0.72; passo >= 2; passo /= 2, peso *= 0.57) {
        for (let y = 0; y < 256; y += passo)
            for (let x = 0; x < 256; x += passo) valores[indice(x, y)] = Math.random() * 2 - 1;
        for (let y = 0; y < 256; y++) {
            const b = y - (y % passo),
                v = curva((y - b) / passo);
            for (let x = 0; x < 256; x++) {
                const a = x - (x % passo),
                    u = curva((x - a) / passo);
                const topo = misturar(valores[indice(a, b)], valores[indice(a + passo, b)], u);
                const base = misturar(
                    valores[indice(a, b + passo)],
                    valores[indice(a + passo, b + passo)],
                    u,
                );
                campo[indice(x, y)] += peso * misturar(topo, base, v);
            }
        }
    }
    return campo;
}

// Um único contorno alimenta o recorte da interface e a iluminação dos pixels próximos.
function criarBorda(x, y, largura, altura, brasa) {
    const alcance = Math.hypot(Math.max(x, largura - x), Math.max(y, altura - y));
    const n = Math.ceil(alcance * 1.24);
    const raios = new Float32Array(n);
    const fase = Math.random() * volta;
    function avancar(t) {
        const p = limitar((t - 0.055) / 0.83);
        const raio = 6 + (alcance + 24) * (p * 0.49 + curva(p) * 0.51);
        const onda = Math.min(1, raio / 510, (1 - p) * 7) * (brasa ? 1 : 0.66);
        const amplitude = Math.min(1.2, alcance / 1000);
        const detalhe = Math.min(1, raio / 600);
        const pontos = [];
        for (let i = 0; i < n; i++) {
            const a = (volta * i) / n,
                z = a + fase;
            // Ondas longas guiam a frente. Frequências altas quebram a silhueta junto às brasas.
            const r =
                raio +
                onda *
                    (amplitude * (46 * Math.sin(4 * z + 3 * t) + 21 * Math.cos(9 * z - 5 * t)) +
                        11 * Math.sin(19 * z + 9 * t) +
                        5 * Math.cos(41 * z - 12 * t) +
                        (brasa
                            ? detalhe *
                              (4.1 * Math.sin(83 * z + 22 * t) +
                                  2.8 * Math.cos(154 * z - 9 * t) +
                                  1.4 * Math.sin(311 * z + 14 * t))
                            : 0));
            raios[i] = r;
            const px = x + Math.cos(a) * r,
                py = y + Math.sin(a) * r;
            if (i % 32 === 0 || (px > -32 && px < largura + 32 && py > -32 && py < altura + 32))
                pontos.push(Math.round(px) + "px " + Math.round(py) + "px");
        }
        return {
            raio,
            recorte: `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${pontos.join(",")}, ${pontos[0]})`,
        };
    }
    return { avancar, raios };
}

function luz(ctx, x, y, r, brasa, alfa) {
    const cor = ctx.createRadialGradient(x, y, 0, x, y, r);
    cor.addColorStop(0, "#fffdec");
    cor.addColorStop(0.1, brasa ? "#ffdb68" : "#fff3ad");
    cor.addColorStop(0.33, brasa ? "#ff7200ab" : "#ffc04799");
    cor.addColorStop(1, "#ff730000");
    ctx.globalAlpha = alfa;
    ctx.fillStyle = cor;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function acender(ctx, x, y, t, brasa) {
    if (t >= 0.24) return;
    const alfa = limitar((0.24 - t) / 0.14);
    const s = 0.34 + 0.8 * Math.sin(limitar(t / 0.16) * 2);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    luz(ctx, 0, 0, brasa ? 48 : 88, brasa, alfa);
    if (brasa) {
        const ar = 6 * Math.sin(t * 50);
        const tinta = ctx.createLinearGradient(0, -29, 0, 10);
        tinta.addColorStop(0, "#ff3c00");
        tinta.addColorStop(0.49, "#ff9200");
        tinta.addColorStop(1, "#fffdd4");
        ctx.fillStyle = tinta;
        ctx.beginPath();
        ctx.moveTo(0, 10);
        ctx.bezierCurveTo(-21, 6, -8, -12, -8, -15);
        ctx.quadraticCurveTo(-8, -7, -5, -6);
        ctx.bezierCurveTo(-6, -18, 5 + ar, -20, ar, -31);
        ctx.bezierCurveTo(4 + ar, -27, 12, -14, 7, -8);
        ctx.quadraticCurveTo(12, -10, 11, -14);
        ctx.bezierCurveTo(17, 0, 8, 10, 0, 10);
        ctx.fill();
        luz(ctx, 0, 2, 12, false, alfa);
    } else {
        ctx.scale(1, 0.052);
        luz(ctx, 0, 0, 124, false, alfa * 0.84);
    }
    ctx.restore();
}

// A distância assinada controla a crosta, o núcleo quente e a língua de fogo.
// A advecção vertical e o desvio lateral da textura produzem o tremor do ar.
function iluminar(imagem, campo, borda, raio, x, y, escala, tempo, brasa) {
    const { width: w, height: h, data } = imagem;
    data.fill(0);
    const faixa = Math.min(1, raio / 78);
    const exterior = (raio + 244) * escala,
        interior = Math.max(0, raio - 238) * escala;
    const cx = x * escala,
        cy = y * escala;
    const passo = borda.length / volta;
    const vento = tempo * 0.156;
    for (let j = Math.max(0, Math.floor(cy - exterior)); j < Math.min(h, cy + exterior); j++) {
        const dy = j - cy,
            dy2 = dy * dy;
        const extremo = Math.sqrt(exterior * exterior - dy2);
        const vazio = Math.sqrt(Math.max(0, interior * interior - dy2));
        const fim = Math.min(w, Math.ceil(cx + extremo));
        const v = j / escala;
        for (let i = Math.max(0, Math.floor(cx - extremo)); i < fim; i++) {
            if (i > cx - vazio && i < cx + vazio) {
                i = Math.floor(cx + vazio);
                continue;
            }
            const dx = i - cx;
            const a = Math.atan2(dy, dx) * passo + borda.length;
            const d = (Math.sqrt(dx * dx + dy2) / escala - borda[Math.round(a) % borda.length]) / faixa;
            if (d > 86 || d < -104) continue;
            const u = i / escala;
            const redemoinho = campo[indice(u * 0.69, v * 0.61 + vento * 0.38)];
            const gas = campo[indice(u * 1.24 + redemoinho * 14, v * 0.57 + vento)];
            const detalhe = campo[indice(u * 2.85 + gas * 10, v * 1.7 + vento * 1.35)];
            const lingua = redemoinho * 0.54 + gas * 0.8 + detalhe * 0.28;
            const k = 4 * (j * w + i);
            let r, g, b, alpha;
            if (brasa) {
                const calor = Math.abs(d + detalhe * 2.2);
                const carvao = limitar((d + 3) / 5) * limitar((24 + lingua * 16 - d) / 12);
                const fumaca = limitar(1 - calor / 84) * limitar(0.43 + redemoinho + detalhe * 0.3);
                const fogo = limitar(1.0 + lingua * 1.1 - calor * (d > 0 ? 0.102 : 0.029));
                const chama = limitar(fogo * 1.8);
                const nucleo = limitar(1 - calor / 5);
                const fulgor = limitar(1 - calor / 47);
                r = 38 + 24 * fumaca + 136 * fulgor * fulgor + chama * 153;
                g = 23 + 24 * fumaca + 24 * fulgor + 121 * fogo * fogo + 72 * nucleo;
                b = 20 + 20 * fumaca - 24 * chama + 72 * nucleo * nucleo + 19 * fogo * fogo;
                alpha = Math.max(fumaca * 0.44, carvao * 0.89, fulgor * fulgor * 0.82, chama, nucleo);
            } else {
                const luz = Math.abs(d + lingua * 3);
                const calor = limitar(1 - luz / 56);
                const brilho = limitar(1 - luz / 14);
                const cinza =
                    limitar(0.64 + gas + detalhe * 0.45) * limitar((d - 5) / 18) * limitar(1 - d / 52);
                r = 255;
                g = 141 + 48 * calor + 46 * brilho + 23 * limitar(1 - luz / 4);
                b = 39 + 47 * calor + 79 * brilho + 66 * limitar(1 - luz / 4);
                alpha = limitar(
                    calor * calor * 0.88 + brilho * 0.7 + cinza * 0.38 + limitar(1 - luz / 90) * 0.14,
                );
            }
            data[k] = r;
            data[k + 1] = g;
            data[k + 2] = b;
            data[k + 3] = 255 * alpha;
        }
    }
}

export function criarFornalha(ctx, largura, altura, x, y, brasa, anterior) {
    const economico = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;
    const escala = Math.min(1.1, Math.sqrt((economico ? 255000 : 520000) / (largura * altura)));
    ctx.canvas.width = Math.round(largura * escala);
    ctx.canvas.height = Math.round(altura * escala);
    ctx.scale(escala, escala);
    const borda = criarBorda(x, y, largura, altura, brasa);
    const campo = anterior && (textura ??= turbulencia());
    const imagem = anterior && ctx.createImageData(ctx.canvas.width, ctx.canvas.height);
    const particulas = [];
    let ultimo = 0,
        maximo = economico ? 72 : 152;
    return (t, tempo) => {
        const dt = Math.max(0, tempo - ultimo);
        ultimo = tempo;
        if (!anterior) {
            ctx.clearRect(0, 0, largura, altura);
            acender(ctx, x, y, t * 0.24, brasa);
            return;
        }
        if (dt > 34 && tempo > 140) maximo = Math.max(48, maximo * 0.88);
        if (t < 0.885) {
            const { raio, recorte } = borda.avancar(t);
            anterior.style.clipPath = recorte;
            iluminar(imagem, campo, borda.raios, raio, x, y, escala, tempo, brasa);
            ctx.putImageData(imagem, 0, 0);
            const quantidade = Math.min(maximo - particulas.length, dt * maximo * (brasa ? 0.014 : 0.021));
            for (let i = 0; i < quantidade; i++) {
                const n = Math.floor(Math.random() * borda.raios.length);
                const a = (volta * n) / borda.raios.length;
                const px = x + Math.cos(a) * borda.raios[n],
                    py = y + Math.sin(a) * borda.raios[n];
                if (px < -10 || px > largura + 10 || py < -10 || py > altura + 35) continue;
                particulas.push({
                    x: px,
                    y: py,
                    inicio: tempo,
                    vida: 240 + Math.random() * 430,
                    tamanho: 0.8 + Math.random() ** 2 * (brasa ? 2.15 : 3.9),
                    fase: a + Math.random(),
                    vx: Math.random() * 0.12 - 0.06,
                    vy: 0.055 + Math.random() * 0.19,
                });
            }
        } else {
            anterior.hidden = true;
            ctx.clearRect(0, 0, largura, altura);
        }
        const fim = limitar((1 - t) * 7);
        for (let i = particulas.length - 1; i >= 0; i--) {
            const p = particulas[i],
                idade = tempo - p.inicio,
                f = idade / p.vida;
            if (f >= 1) {
                particulas.splice(i, 1);
                continue;
            }
            const px = p.x + p.vx * idade + 13 * f * Math.sin(p.fase + f * 8),
                py = p.y - p.vy * idade;
            const alfa = (1 - f) * fim;
            const s = p.tamanho * (1 - f * 0.42);
            if (brasa || f < 0.12) luz(ctx, px, py, s * 3.9, brasa, alfa * 0.43);
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(p.fase + (brasa ? 1 : 6) * f);
            ctx.globalAlpha = alfa;
            ctx.fillStyle = brasa
                ? f < 0.34
                    ? "#fff3b0"
                    : "#ff8824"
                : f < 0.12
                  ? "#ffb642"
                  : i % 2
                    ? "#685344"
                    : "#b3a99b";
            if (brasa) ctx.fillRect(-s / 2, -s, s, 2 * s);
            else {
                // Lascas que viram no ar, da brasa ainda acesa à cinza fria.
                ctx.scale(Math.sin(p.fase + f * 10), 1);
                ctx.beginPath();
                ctx.moveTo(-s, -s * 0.25);
                ctx.lineTo(-s * 0.4, -s * 1.45);
                ctx.lineTo(s, 0.18 * s);
                ctx.lineTo(0.3 * s, 0.87 * s);
                ctx.fill();
            }
            ctx.restore();
        }
        ctx.globalAlpha = 1;
        acender(ctx, x, y, t, brasa);
        if (!brasa && t > 0.76) {
            luz(
                ctx,
                x > largura / 2 ? 0 : largura,
                altura,
                largura * 0.48,
                false,
                0.26 * Math.sin(((t - 0.76) * Math.PI) / 0.24),
            );
        }
    };
}
