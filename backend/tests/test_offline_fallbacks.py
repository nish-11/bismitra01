import asyncio
from types import SimpleNamespace

from redis.exceptions import RedisError
from sqlalchemy.exc import OperationalError

from backend.agent import cache as cache_module
from backend.agent import graph as graph_module
from backend import main as main_module


def test_postgres_initialization_failure_does_not_block_startup(monkeypatch):
    async def fail_init():
        raise OperationalError("connect", {}, RuntimeError("offline"))

    async def close_db():
        return None

    monkeypatch.setattr(main_module, "init_db", fail_init)
    monkeypatch.setattr(main_module, "close_db", close_db)

    async def run_lifespan():
        async with main_module.lifespan(main_module.app):
            return True

    assert asyncio.run(run_lifespan())


def test_cache_check_skips_when_redis_is_offline(monkeypatch):
    async def fail_initialize(self):
        raise RedisError("offline")

    monkeypatch.setattr(cache_module.SemanticCache, "initialize", fail_initialize)
    monkeypatch.setattr(cache_module, "_semantic_cache", None)
    monkeypatch.setattr(cache_module, "_cache_unavailable", False)

    result = asyncio.run(graph_module.cache_check_node(SimpleNamespace(bypass_cache=False)))

    assert result == {"cache_hit": False}
    assert cache_module._cache_unavailable is True


def test_missing_embedder_skips_semantic_cache(monkeypatch):
    async def cache_should_not_initialize():
        raise AssertionError("cache should not initialize without the dense embedder")

    monkeypatch.setattr(graph_module, "_HAS_SENTENCE_TRANSFORMERS", False)
    monkeypatch.setattr(graph_module, "_embedding_cache_warning_logged", False)
    monkeypatch.setattr(graph_module, "get_semantic_cache", cache_should_not_initialize)

    result = asyncio.run(graph_module.cache_check_node(SimpleNamespace(bypass_cache=False)))

    assert result == {"cache_hit": False}


def test_missing_embedder_skips_cache_store(monkeypatch):
    monkeypatch.setattr(graph_module, "_HAS_SENTENCE_TRANSFORMERS", False)
    monkeypatch.setattr(graph_module, "_embedding_cache_warning_logged", True)

    result = asyncio.run(
        graph_module.cache_store_node(
            SimpleNamespace(
                cache_hit=False,
                final_response="A response",
                tokens_used=12,
            )
        )
    )

    assert result == {"tokens_used": 12}
