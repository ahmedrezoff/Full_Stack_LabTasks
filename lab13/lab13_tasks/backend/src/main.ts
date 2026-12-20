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

    const port = Number(process.env.PORT || 3013);
    await app.listen(port, process.env.APP_HOST || "127.0.0.1");
    console.log("Store running on port " + port);
}

main().catch(function(error)
{
    console.error(error);
    process.exitCode = 1;
});
