package com.eventadmin.api.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "app.upload")
public class FileStorageProperties {

    private String dir;
    private String publicPrefix;

    public String getDir() { return dir; }
    public void setDir(String dir) { this.dir = dir; }
    public String getPublicPrefix() { return publicPrefix; }
    public void setPublicPrefix(String publicPrefix) { this.publicPrefix = publicPrefix; }
}
