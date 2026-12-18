import { join } from "node:path";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";

async function main()
{
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    app.enableShutdownHooks();
    app.setGlobalPrefix("api");
    app.useStaticAssets(join(__dirname, "..", "..", "frontend", "dist"));

    const port = process.env.PORT || 3012;
    await app.listen(port, "127.0.0.1");
    console.log("Store running at http://localhost:" + port);
}

main().catch(function(error)
{
    console.error(error);
    process.exitCode = 1;
});
