const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function buildPasswordResetEmail({ name, url }: { name: string; url: string }) {
    const subject = 'Restablecé tu contraseña de Corbench'

    const text = [
        `Hola ${name},`,
        '',
        'Recibimos un pedido para cambiar la contraseña de tu cuenta. Elegí una nueva con este enlace (vale 1 hora y se usa una sola vez):',
        '',
        url,
        '',
        'Si no lo pediste vos, ignorá este correo: tu contraseña actual sigue funcionando.',
    ].join('\n')

    const html = `
        <div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;color:#0f2e2a">
            <p style="font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#4d7c0f;margin:0 0 16px">Corbench</p>
            <h1 style="font-size:22px;margin:0 0 12px">Restablecé tu contraseña</h1>
            <p style="line-height:1.5">Hola ${escapeHtml(name)}, recibimos un pedido para cambiar la contraseña de tu cuenta. El enlace vale 1 hora y se usa una sola vez.</p>
            <p style="margin:24px 0">
                <a href="${escapeHtml(url)}" style="display:inline-block;background:#84cc16;color:#1a2e05;padding:12px 24px;border-radius:2px;font-weight:700;text-decoration:none">Elegir una contraseña nueva</a>
            </p>
            <p style="font-size:13px;color:#555;line-height:1.5">Si el botón no funciona, copiá este enlace en tu navegador:<br>${escapeHtml(url)}</p>
            <p style="font-size:13px;color:#555">Si no lo pediste vos, ignorá este correo: tu contraseña actual sigue funcionando.</p>
        </div>`

    return { subject, text, html }
}