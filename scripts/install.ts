import 'dotenv/config';
import { spawn, spawnSync } from 'node:child_process';

const composeFile = process.env.MATCHIT_COMPOSE_FILE;
const postgresService =
    process.env.MATCHIT_POSTGRES_SERVICE ?? 'postgres';

const composeArgs = composeFile
    ? ['compose', '-f', composeFile]
    : ['compose'];

const isWindows = process.platform === 'win32';
const npmCommand = isWindows ? 'npm.cmd' : 'npm';

function runCommand(
    command: string,
    args: string[],
): Promise<void> {
    return new Promise((resolve, reject) => {
        const child = spawn(command, args, {
            stdio: 'inherit',
            shell: isWindows && command === 'npm.cmd',
        });

        child.on('error', (error) => {
            reject(error);
        });

        child.on('close', (code) => {
            if (code === 0) {
                resolve();
            } else {
                reject(
                    new Error(`${command} ${args.join(' ')} failed with exit code ${code}.`),
                );
            }
        });
    });
}

function delay(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function waitForPostgres(): Promise<void> {
    const maxAttempts = 30;

    console.log('Waiting for PostgreSQL to become ready...');

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const result = spawnSync(
            'docker',
            [
                'compose',
                'exec',
                '-T',
                'postgres',
                'pg_isready',
                '-U',
                'postgres',
            ],
            { stdio: 'ignore' },
        );

        if (result.status === 0) {
            console.log('PostgreSQL is ready.');
            return;
        }

        await delay(2000);
    }

    throw new Error(
        'PostgreSQL did not become ready within 60 seconds. Check Docker Desktop and the PostgreSQL container.',
    );
}

async function main(): Promise<void> {
    if (!process.env.DATABASE_URL) {
        throw new Error(
            'DATABASE_URL is missing. Configure your local .env file first.',
        );
    }

    console.log('');
    console.log('===================================');
    console.log('       MatchIT Installation');
    console.log('===================================');
    console.log('');

    console.log('Step 1/7: Starting PostgreSQL...');
    await runCommand('docker', [
        ...composeArgs,
        'up',
        '-d',
        postgresService,
    ]);

    console.log('');
    console.log('Step 2/7: Checking PostgreSQL...');
    const result = spawnSync(
        'docker',
        [
            ...composeArgs,
            'exec',
            '-T',
            postgresService,
            'pg_isready',
            '-U',
            'postgres',
        ],
        { stdio: 'ignore' },
    );

    console.log('');
    console.log('Step 3/7: Generating Prisma Client...');
    await runCommand(npmCommand, ['run', 'db:generate']);

    console.log('');
    console.log('Step 4/7: Applying database migrations...');
    await runCommand(npmCommand, ['run', 'db:migrate:deploy']);

    console.log('');
    console.log('Step 5/7: Seeding base data...');
    await runCommand(npmCommand, ['run', 'db:seed']);

    console.log('');
    console.log('Step 6/7: Ensuring the first admin account...');
    await runCommand(npmCommand, ['run', 'db:ensure-admin']);

    console.log('');
    console.log('Step 7/7: Building the backend...');
    await runCommand(npmCommand, ['run', 'build']);

    console.log('');
    console.log('===================================');
    console.log('MatchIT installation completed.');
    console.log('===================================');
}

main().catch((error: unknown) => {
    console.error('');
    console.error('===================================');
    console.error('MatchIT installation failed.');
    console.error('===================================');

    if (error instanceof Error) {
        console.error(error.message);
    } else {
        console.error('An unexpected error occurred.');
    }

    console.error('');
    console.error(
        'The installation did not complete. Resolve the issue and run npm run install:matchit again.',
    );

    process.exitCode = 1;
});
