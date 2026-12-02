import { Readable, Writable } from 'node:stream';
import { Client } from 'basic-ftp';

const FAJL = 'uditok.txt';

async function ftp(muvelet) {
    const client = new Client();

    try {
        await client.access({
            host: process.env.FTP_HOST || '127.0.0.1',
            port: Number(process.env.FTP_PORT || 21),
            user: process.env.FTP_USER || 'tester',
            password: process.env.FTP_PASSWORD || 'password'
        });
        return await muvelet(client);
    } finally {
        client.close();
    }
}

export function beolvas() {
    return ftp(async (client) => {
        const darabok = [];
        const cel = new Writable({
            write(darab, encoding, callback) {
                darabok.push(darab);
                callback();
            }
        });

        await client.downloadTo(cel, FAJL);

        return Buffer.concat(darabok)
            .toString('utf8')
            .split(/\r?\n/)
            .filter((sor) => sor.trim() !== '')
            .map((sor) => {
                const [nev, liter, bubis] = sor.trim().split(';');
                return { nev, liter: Number(liter), bubis_e: bubis === 'true' };
            });
    });
}

export function kiir(uditok) {
    const tartalom = uditok.map((u) => `${u.nev};${u.liter};${u.bubis_e}\n`).join('');

    return ftp((client) => client.uploadFrom(Readable.from([Buffer.from(tartalom)]), FAJL));
}
